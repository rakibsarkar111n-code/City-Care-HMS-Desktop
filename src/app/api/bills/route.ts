import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { calculateTotalFee } from '@/lib/billing';
import { generateNextCode, getDb } from '@/lib/db';

export async function GET(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const query = (searchParams.get('q') || '').trim().toLowerCase();

  const db = getDb();
  let bills = db
    .prepare(
      `SELECT b.*, p.name AS patient_name, p.patient_code, a.appointment_code
       FROM bills b
       JOIN patients p ON b.patient_id = p.id
       LEFT JOIN appointments a ON b.appointment_id = a.id
       ORDER BY b.id DESC`
    )
    .all() as Array<Record<string, unknown>>;

  if (query) {
    bills = bills.filter(
      (b) =>
        String(b.bill_code).toLowerCase().includes(query) ||
        String(b.patient_name).toLowerCase().includes(query) ||
        String(b.patient_code).toLowerCase().includes(query)
    );
  }

  return NextResponse.json({ bills });
}

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const patientId = Number(body.patient_id);
    const appointmentId = body.appointment_id ? Number(body.appointment_id) : null;
    const consultationFee = Number(body.consultation_fee || 0);
    const serviceFee = Number(body.service_fee || 0);
    const discount = Number(body.discount || 0);
    const status = body.status === 'Paid' ? 'Paid' : 'Unpaid';

    if (!patientId) {
      return NextResponse.json({ error: 'Patient is required.' }, { status: 400 });
    }

    const totalFee = calculateTotalFee(consultationFee, serviceFee, discount);
    const db = getDb();
    const patientExists = db.prepare('SELECT id FROM patients WHERE id = ?').get(patientId);
    if (!patientExists) {
      return NextResponse.json({ error: 'Selected patient does not exist.' }, { status: 404 });
    }
    if (appointmentId) {
      const apptExists = db.prepare('SELECT id FROM appointments WHERE id = ?').get(appointmentId);
      if (!apptExists) {
        return NextResponse.json({ error: 'Selected appointment does not exist.' }, { status: 404 });
      }
    }

    const billCode = generateNextCode(db, 'bills', 'BILL');
    const paidAt = status === 'Paid' ? new Date().toISOString() : null;

    const result = db
      .prepare(
        'INSERT INTO bills (bill_code, patient_id, appointment_id, consultation_fee, service_fee, discount, total_fee, status, paid_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
      )
      .run(billCode, patientId, appointmentId, consultationFee, serviceFee, discount, totalFee, status, paidAt);

    const bill = db.prepare('SELECT * FROM bills WHERE id = ?').get(result.lastInsertRowid);
    return NextResponse.json({ bill }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to generate bill.' }, { status: 500 });
  }
}
