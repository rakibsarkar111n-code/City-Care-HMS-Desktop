import { describe, it, expect, beforeEach, vi } from 'vitest';
import bcrypt from 'bcryptjs';

const mockDb = {
  prepare: vi.fn(),
};

vi.mock('@/lib/db', () => ({
  getDb: vi.fn(() => mockDb),
  generateNextCode: vi.fn((_db: unknown, _table: string, prefix: string) => `${prefix}-0099`),
}));

const mockSession = { id: 1, name: 'Super Admin', email: 'admin@hospital.com' };
const mockGetAdminSession = vi.fn(async () => mockSession);

vi.mock('@/lib/auth', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/auth')>();
  return {
    ...actual,
    getAdminSession: () => mockGetAdminSession(),
  };
});

import { GET as pingGet } from '@/app/api/ping/route';
import { POST as loginPost, DELETE as logoutDelete } from '@/app/api/auth/route';
import { GET as patientsGet, POST as patientsPost } from '@/app/api/patients/route';
import { PUT as patientPut, DELETE as patientDelete } from '@/app/api/patients/[id]/route';
import { GET as doctorsGet, POST as doctorsPost } from '@/app/api/doctors/route';
import { PUT as doctorPut, DELETE as doctorDelete } from '@/app/api/doctors/[id]/route';
import { GET as apptsGet, POST as apptsPost } from '@/app/api/appointments/route';
import { PUT as apptPut, DELETE as apptDelete } from '@/app/api/appointments/[id]/route';
import { GET as billsGet, POST as billsPost } from '@/app/api/bills/route';
import { PATCH as billPatch, DELETE as billDelete } from '@/app/api/bills/[id]/route';

describe('Mocked API Route Tests (Database & Auth Isolated)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetAdminSession.mockResolvedValue(mockSession);
  });

  it('POST /api/auth authenticates admin against mocked DB and sets session cookie', async () => {
    const passwordHash = bcrypt.hashSync('123456', 4);
    mockDb.prepare.mockReturnValueOnce({
      get: vi.fn(() => ({
        id: 1,
        name: 'Super Admin',
        email: 'admin@hospital.com',
        password_hash: passwordHash,
      })),
    });

    const req = new Request('http://localhost/api/auth', {
      method: 'POST',
      body: JSON.stringify({ email: 'admin@hospital.com', password: '123456' }),
    });
    const res = await loginPost(req);
    expect(res.status).toBe(200);
    expect(res.headers.get('set-cookie')).toContain('hms_admin_session=');

    const logoutRes = await logoutDelete();
    expect(logoutRes.status).toBe(200);
  });

  it('GET /api/patients returns 401 when unauthenticated and filters results when authenticated', async () => {
    mockGetAdminSession.mockResolvedValueOnce(null as never);
    const unauthRes = await patientsGet(new Request('http://localhost/api/patients'));
    expect(unauthRes.status).toBe(401);

    mockDb.prepare.mockReturnValueOnce({
      all: vi.fn(() => [
        { id: 1, patient_code: 'PAT-0001', name: 'Rahim Uddin', phone: '01811' },
        { id: 2, patient_code: 'PAT-0002', name: 'Fatema Begum', phone: '01922' },
      ]),
    });

    const authRes = await patientsGet(new Request('http://localhost/api/patients?q=rahim'));
    const json = await authRes.json();
    expect(authRes.status).toBe(200);
    expect(json.patients).toHaveLength(1);
    expect(json.patients[0].name).toBe('Rahim Uddin');
  });

  it('POST, PUT, DELETE /api/patients work with mocked SQLite', async () => {
    mockDb.prepare
      .mockReturnValueOnce({ run: vi.fn(() => ({ lastInsertRowid: 99 })) })
      .mockReturnValueOnce({
        get: vi.fn(() => ({ id: 99, patient_code: 'PAT-0099', name: 'Mock Patient' })),
      });

    const createRes = await patientsPost(
      new Request('http://localhost/api/patients', {
        method: 'POST',
        body: JSON.stringify({ name: 'Mock Patient', age: 30, gender: 'Male', phone: '01712345678' }),
      })
    );
    expect(createRes.status).toBe(201);

    mockDb.prepare
      .mockReturnValueOnce({ run: vi.fn(() => ({ changes: 1 })) })
      .mockReturnValueOnce({ get: vi.fn(() => ({ id: 99, name: 'Updated Mock' })) });

    const putRes = await patientPut(
      new Request('http://localhost/api/patients/99', {
        method: 'PUT',
        body: JSON.stringify({ name: 'Updated Mock', age: 31, gender: 'Male', phone: '01712345678' }),
      }),
      { params: Promise.resolve({ id: '99' }) }
    );
    expect(putRes.status).toBe(200);

    mockDb.prepare.mockReturnValueOnce({ run: vi.fn(() => ({ changes: 1 })) });
    const delRes = await patientDelete(new Request('http://localhost/api/patients/99', { method: 'DELETE' }), {
      params: Promise.resolve({ id: '99' }),
    });
    expect(delRes.status).toBe(200);
  });

  it('GET and POST /api/doctors work with mocked SQLite', async () => {
    mockDb.prepare.mockReturnValueOnce({
      all: vi.fn(() => [{ id: 1, doctor_code: 'DOC-0001', name: 'Dr. Ayesha', department: 'Cardiology', phone: '017' }]),
    });
    const listRes = await doctorsGet(new Request('http://localhost/api/doctors?q=Cardiology'));
    expect(listRes.status).toBe(200);
    expect((await listRes.json()).doctors).toHaveLength(1);

    mockDb.prepare
      .mockReturnValueOnce({ run: vi.fn(() => ({ lastInsertRowid: 12 })) })
      .mockReturnValueOnce({ get: vi.fn(() => ({ id: 12, doctor_code: 'DOC-0099', name: 'Dr. Mock' })) });
    const postRes = await doctorsPost(
      new Request('http://localhost/api/doctors', {
        method: 'POST',
        body: JSON.stringify({ name: 'Dr. Mock', department: 'ENT', phone: '01711111111', consultation_fee: 600 }),
      })
    );
    expect(postRes.status).toBe(201);
  });

  it('GET, POST, PATCH /api/bills calculate total fee and update Paid status using mocked SQLite', async () => {
    mockDb.prepare.mockReturnValueOnce({
      all: vi.fn(() => [{ id: 1, bill_code: 'BILL-0001', patient_name: 'Rahim', patient_code: 'PAT-0001', total_fee: 1000 }]),
    });
    const listRes = await billsGet(new Request('http://localhost/api/bills'));
    expect(listRes.status).toBe(200);

    const insertRun = vi.fn(() => ({ lastInsertRowid: 50 }));
    mockDb.prepare
      .mockReturnValueOnce({ get: vi.fn(() => ({ id: 1 })) }) // patient exists
      .mockReturnValueOnce({ run: insertRun })
      .mockReturnValueOnce({ get: vi.fn(() => ({ id: 50, bill_code: 'BILL-0099', total_fee: 950, status: 'Unpaid' })) });

    const createRes = await billsPost(
      new Request('http://localhost/api/bills', {
        method: 'POST',
        body: JSON.stringify({ patient_id: 1, consultation_fee: 800, service_fee: 250, discount: 100, status: 'Unpaid' }),
      })
    );
    expect(createRes.status).toBe(201);
    expect(insertRun).toHaveBeenCalledWith('BILL-0099', 1, null, 800, 250, 100, 950, 'Unpaid', null);

    mockDb.prepare
      .mockReturnValueOnce({ run: vi.fn(() => ({ changes: 1 })) })
      .mockReturnValueOnce({ get: vi.fn(() => ({ id: 50, status: 'Paid' })) });
    const patchRes = await billPatch(
      new Request('http://localhost/api/bills/50', {
        method: 'PATCH',
        body: JSON.stringify({ status: 'Paid' }),
      }),
      { params: Promise.resolve({ id: '50' }) }
    );
    expect(patchRes.status).toBe(200);
    expect((await patchRes.json()).bill.status).toBe('Paid');

    mockDb.prepare.mockReturnValueOnce({ run: vi.fn(() => ({ changes: 1 })) });
    const delBillRes = await billDelete(new Request('http://localhost/api/bills/50', { method: 'DELETE' }), {
      params: Promise.resolve({ id: '50' }),
    });
    expect(delBillRes.status).toBe(200);
  });

  it('PUT and DELETE /api/doctors/[id] and GET /api/ping work with mocked DB', async () => {
    const pingRes = await pingGet();
    expect(pingRes.status).toBe(200);

    mockDb.prepare
      .mockReturnValueOnce({ run: vi.fn(() => ({ changes: 1 })) })
      .mockReturnValueOnce({ get: vi.fn(() => ({ id: 4, consultation_fee: 900 })) });
    const updRes = await doctorPut(
      new Request('http://localhost/api/doctors/4', {
        method: 'PUT',
        body: JSON.stringify({ name: 'Dr. Mock', department: 'Cardiology', phone: '01711', consultation_fee: 900 }),
      }),
      { params: Promise.resolve({ id: '4' }) }
    );
    expect(updRes.status).toBe(200);

    mockDb.prepare.mockReturnValueOnce({ run: vi.fn(() => ({ changes: 1 })) });
    const delRes = await doctorDelete(new Request('http://localhost/api/doctors/4', { method: 'DELETE' }), {
      params: Promise.resolve({ id: '4' }),
    });
    expect(delRes.status).toBe(200);
  });

  it('GET, POST, PUT, DELETE /api/appointments work with mocked SQLite', async () => {
    mockDb.prepare.mockReturnValueOnce({
      all: vi.fn(() => [{ id: 1, appointment_code: 'APT-0001', status: 'Booked' }]),
    });
    const listRes = await apptsGet();
    expect(listRes.status).toBe(200);

    mockDb.prepare
      .mockReturnValueOnce({ get: vi.fn(() => ({ id: 1 })) }) // patient exists
      .mockReturnValueOnce({ get: vi.fn(() => ({ id: 1, consultation_fee: 800 })) }) // doctor exists
      .mockReturnValueOnce({ run: vi.fn(() => ({ lastInsertRowid: 10 })) }) // insert appointment
      .mockReturnValueOnce({ get: vi.fn(() => undefined) }) // AutoBillingObserver check existing bill
      .mockReturnValueOnce({ run: vi.fn(() => ({ lastInsertRowid: 11 })) }) // AutoBillingObserver insert bill
      .mockReturnValueOnce({ get: vi.fn(() => ({ id: 10, appointment_code: 'APT-0099', status: 'Booked' })) }); // fetch created

    const createRes = await apptsPost(
      new Request('http://localhost/api/appointments', {
        method: 'POST',
        body: JSON.stringify({
          patient_id: 1,
          doctor_id: 1,
          appointment_date: '2026-12-20',
          time_slot: '10:00 AM',
          reason: 'Checkup',
        }),
      })
    );
    expect(createRes.status).toBe(201);

    mockDb.prepare
      .mockReturnValueOnce({
        get: vi.fn(() => ({
          id: 10,
          appointment_code: 'APT-0099',
          patient_id: 1,
          doctor_id: 1,
          appointment_date: '2026-12-20',
          time_slot: '10:00 AM',
          status: 'Booked',
        })),
      })
      .mockReturnValueOnce({ run: vi.fn(() => ({ changes: 1 })) })
      .mockReturnValueOnce({ get: vi.fn(() => ({ id: 10, status: 'Completed' })) });

    const putRes = await apptPut(
      new Request('http://localhost/api/appointments/10', {
        method: 'PUT',
        body: JSON.stringify({ status: 'Completed' }),
      }),
      { params: Promise.resolve({ id: '10' }) }
    );
    expect(putRes.status).toBe(200);

    mockDb.prepare
      .mockReturnValueOnce({
        get: vi.fn(() => ({
          id: 10,
          appointment_code: 'APT-0099',
          patient_id: 1,
          doctor_id: 1,
          appointment_date: '2026-12-20',
          time_slot: '10:00 AM',
        })),
      })
      .mockReturnValueOnce({ run: vi.fn(() => ({ changes: 1 })) });

    const delRes = await apptDelete(new Request('http://localhost/api/appointments/10', { method: 'DELETE' }), {
      params: Promise.resolve({ id: '10' }),
    });
    expect(delRes.status).toBe(200);
  });
});
