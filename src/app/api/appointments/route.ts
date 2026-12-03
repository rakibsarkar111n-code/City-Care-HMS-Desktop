import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { generateNextCode, getDb } from '@/lib/db';
import { appointmentEventBus } from '@/patterns/AppointmentObserver';

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const db = getDb();
  const appointments = db
    .prepare(
      `SELECT a.*,
              p.name AS patient_name, p.patient_code,
              d.name AS doctor_name, d.doctor_code, d.department, d.consultation_fee
       FROM appointments a
       JOIN patients p ON a.patient_id = p.id
       JOIN doctors d ON a.doctor_id = d.id
       ORDER BY a.id DESC`
    )
    .all();

  return NextResponse.json({ appointments });
}

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const patientId = Number(body.patient_id);
    const doctorId = Number(body.doctor_id);
    const appointmentDate = String(body.appointment_date || '').trim();
    const timeSlot = String(body.time_slot || '').trim();
    const reason = String(body.reason || '').trim();

    if (!patientId || !doctorId || !appointmentDate || !timeSlot) {
      return NextResponse.json({ error: 'Patient, doctor, date, and time slot are required.' }, { status: 400 });
    }

    const db = getDb();
    const patientExists = db.prepare('SELECT id FROM patients WHERE id = ?').get(patientId);
    if (!patientExists) {
      return NextResponse.json({ error: 'Selected patient does not exist.' }, { status: 404 });
    }
    const doctor = db
      .prepare('SELECT id, consultation_fee FROM doctors WHERE id = ?')
      .get(doctorId) as { id: number; consultation_fee: number } | undefined;
    if (!doctor) {
      return NextResponse.json({ error: 'Selected doctor does not exist.' }, { status: 404 });
    }

    const appointmentCode = generateNextCode(db, 'appointments', 'APT');
    const result = db
      .prepare(
        'INSERT INTO appointments (appointment_code, patient_id, doctor_id, appointment_date, time_slot, reason, status) VALUES (?, ?, ?, ?, ?, ?, ?)'
      )
      .run(appointmentCode, patientId, doctorId, appointmentDate, timeSlot, reason, 'Booked');

    const appointmentId = Number(result.lastInsertRowid);

    // Notify Observer listeners (logs notification & auto-creates consultation bill)
    appointmentEventBus.notify(
      {
        type: 'booked',
        appointmentId,
        appointmentCode,
        patientId,
        doctorId,
        appointmentDate,
        timeSlot,
        status: 'Booked',
        consultationFee: doctor.consultation_fee,
        timestamp: new Date().toISOString(),
      },
      db
    );

    const appointment = db.prepare('SELECT * FROM appointments WHERE id = ?').get(appointmentId);
    return NextResponse.json({ appointment }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to book appointment.' }, { status: 500 });
  }
}
