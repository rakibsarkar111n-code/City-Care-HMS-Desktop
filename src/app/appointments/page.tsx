import { PageShell } from '@/components/PageShell';
import { AppointmentsManager, AppointmentRow } from '@/components/AppointmentsManager';
import { getDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default function AppointmentsPage() {
  const db = getDb();

  const appointments = db
    .prepare(
      `SELECT a.*,
              p.name AS patient_name, p.patient_code,
              d.name AS doctor_name, d.department
       FROM appointments a
       JOIN patients p ON a.patient_id = p.id
       JOIN doctors d ON a.doctor_id = d.id
       ORDER BY a.id DESC`
    )
    .all()
    .map((row) => ({ ...row })) as unknown as AppointmentRow[];

  const patients = (
    db.prepare('SELECT id, patient_code, name FROM patients ORDER BY name ASC').all() as Array<{
      id: number;
      patient_code: string;
      name: string;
    }>
  ).map((p) => ({ id: p.id, label: `${p.name} (${p.patient_code})` }));

  const doctors = (
    db.prepare('SELECT id, doctor_code, name, department FROM doctors ORDER BY name ASC').all() as Array<{
      id: number;
      doctor_code: string;
      name: string;
      department: string;
    }>
  ).map((d) => ({ id: d.id, label: `${d.name} - ${d.department}` }));

  return (
    <PageShell>
      <AppointmentsManager initialAppointments={appointments} patients={patients} doctors={doctors} />
    </PageShell>
  );
}
