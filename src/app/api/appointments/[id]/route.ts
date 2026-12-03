import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { appointmentEventBus } from '@/patterns/AppointmentObserver';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { id } = await params;
    const body = await req.json();
    const db = getDb();

    const existing = db.prepare('SELECT * FROM appointments WHERE id = ?').get(Number(id)) as
      | Record<string, unknown>
      | undefined;

    if (!existing) {
      return NextResponse.json({ error: 'Appointment not found.' }, { status: 404 });
    }

    const doctorId = body.doctor_id ? Number(body.doctor_id) : Number(existing.doctor_id);
    const appointmentDate = body.appointment_date ? String(body.appointment_date) : String(existing.appointment_date);
    const timeSlot = body.time_slot ? String(body.time_slot) : String(existing.time_slot);
    const reason = body.reason !== undefined ? String(body.reason) : String(existing.reason || '');
    const status = body.status ? String(body.status) : String(existing.status);

    db.prepare(
      'UPDATE appointments SET doctor_id = ?, appointment_date = ?, time_slot = ?, reason = ?, status = ? WHERE id = ?'
    ).run(doctorId, appointmentDate, timeSlot, reason, status, Number(id));

    appointmentEventBus.notify(
      {
        type: status === 'Cancelled' ? 'cancelled' : 'updated',
        appointmentId: Number(id),
        appointmentCode: String(existing.appointment_code),
        patientId: Number(existing.patient_id),
        doctorId,
        appointmentDate,
        timeSlot,
        status,
        timestamp: new Date().toISOString(),
      },
      db
    );

    const updated = db.prepare('SELECT * FROM appointments WHERE id = ?').get(Number(id));
    return NextResponse.json({ appointment: updated });
  } catch {
    return NextResponse.json({ error: 'Failed to update appointment.' }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;
  const db = getDb();
  const existing = db.prepare('SELECT * FROM appointments WHERE id = ?').get(Number(id)) as
    | Record<string, unknown>
    | undefined;

  if (!existing) {
    return NextResponse.json({ error: 'Appointment not found.' }, { status: 404 });
  }

  db.prepare("UPDATE appointments SET status = 'Cancelled' WHERE id = ?").run(Number(id));

  appointmentEventBus.notify(
    {
      type: 'cancelled',
      appointmentId: Number(id),
      appointmentCode: String(existing.appointment_code),
      patientId: Number(existing.patient_id),
      doctorId: Number(existing.doctor_id),
      appointmentDate: String(existing.appointment_date),
      timeSlot: String(existing.time_slot),
      status: 'Cancelled',
      timestamp: new Date().toISOString(),
    },
    db
  );

  return NextResponse.json({ message: 'Appointment cancelled.' });
}
