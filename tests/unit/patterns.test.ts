import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import bcrypt from 'bcryptjs';
import { DatabaseConnection, closeDb, generateNextCode } from '@/lib/db';
import { RecordFactory } from '@/patterns/RecordFactory';
import {
  AppointmentEventBus,
  NotificationLogObserver,
  AutoBillingObserver,
  AppointmentEvent,
} from '@/patterns/AppointmentObserver';

describe('Design Pattern 1: Singleton (DatabaseConnection)', () => {
  beforeEach(() => {
    process.env.HMS_DB_PATH = ':memory:';
    closeDb();
  });

  afterEach(() => {
    closeDb();
    delete process.env.HMS_DB_PATH;
  });

  it('returns the exact same instance and seeds default tables', () => {
    const first = DatabaseConnection.getInstance();
    const second = DatabaseConnection.getInstance();
    expect(first).toBe(second);

    const db = first.getConnection();
    const admin = db.prepare("SELECT email FROM admins WHERE email = 'admin@hospital.com'").get() as {
      email: string;
    };
    expect(admin.email).toBe('admin@hospital.com');
    expect(generateNextCode(db, 'patients', 'PAT')).toBe('PAT-0003');
  });
});

describe('Design Pattern 2: Factory (RecordFactory)', () => {
  it('creates standardized admin, patient, and doctor records', () => {
    const admin = RecordFactory.createRecord('admin', 'ADM-0001', {
      name: 'Super Admin',
      email: 'ADMIN@hospital.com',
      password: 'secret',
    });
    expect(admin.email).toBe('admin@hospital.com');
    expect(bcrypt.compareSync('secret', admin.password_hash)).toBe(true);

    const patient = RecordFactory.createRecord('patient', 'PAT-0005', {
      name: 'Sara Ali',
      age: 26,
      gender: 'Female',
      phone: '01711112222',
      address: 'Dhaka',
    });
    expect(patient).toMatchObject({
      role: 'patient',
      patient_code: 'PAT-0005',
      name: 'Sara Ali',
      age: 26,
    });

    const doctor = RecordFactory.createRecord('doctor', 'DOC-0004', {
      name: 'Dr. Hasan',
      department: 'Cardiology',
      phone: '01811112222',
      consultation_fee: 700,
    });
    expect(doctor).toMatchObject({
      role: 'doctor',
      doctor_code: 'DOC-0004',
      department: 'Cardiology',
      consultation_fee: 700,
    });
  });

  it('throws validation errors for missing fields', () => {
    expect(() =>
      RecordFactory.createRecord('patient', 'PAT-0001', {
        name: '',
        age: 20,
        gender: 'Male',
        phone: '01700',
      })
    ).toThrow('Name is required.');

    expect(() =>
      RecordFactory.createRecord('doctor', 'DOC-0001', {
        name: 'Dr. X',
        department: '',
        phone: '01700',
        consultation_fee: 500,
      })
    ).toThrow();
  });
});

describe('Design Pattern 3: Observer (AppointmentEventBus)', () => {
  const sampleEvent: AppointmentEvent = {
    type: 'booked',
    appointmentId: 10,
    appointmentCode: 'APT-0010',
    patientId: 1,
    doctorId: 2,
    appointmentDate: '2026-12-20',
    timeSlot: '11:00 AM',
    status: 'Booked',
    consultationFee: 750,
    timestamp: '2026-12-04T10:00:00.000Z',
  };

  it('notifies subscribed observers and stops notifying after unsubscribe', () => {
    const bus = new AppointmentEventBus();
    const logger = new NotificationLogObserver();
    bus.subscribe(logger);

    bus.notify(sampleEvent);
    expect(logger.getLogs()).toHaveLength(1);
    expect(logger.getLogs()[0]).toContain('APT-0010 booked (Booked)');

    bus.unsubscribe(logger);
    bus.notify({ ...sampleEvent, type: 'cancelled', status: 'Cancelled' });
    expect(logger.getLogs()).toHaveLength(1);
  });

  it('AutoBillingObserver inserts an Unpaid bill using a mocked DB', () => {
    const runMock = vi.fn();
    const getMock = vi
      .fn()
      .mockReturnValueOnce(undefined) // no existing bill
      .mockReturnValueOnce({ maxId: 4 }); // generateNextCode maxId

    const mockDb = {
      prepare: vi.fn((sql: string) => {
        if (sql.startsWith('INSERT INTO bills')) {
          return { run: runMock };
        }
        return { get: getMock };
      }),
    };

    const observer = new AutoBillingObserver();
    observer.update(sampleEvent, mockDb as never);

    expect(runMock).toHaveBeenCalledWith('BILL-0005', 1, 10, 750, 750, 'Unpaid');
  });
});
