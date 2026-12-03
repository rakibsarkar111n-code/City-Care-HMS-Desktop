import { PageShell } from '@/components/PageShell';
import { BillingManager, BillRow } from '@/components/BillingManager';
import { getDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default function BillingPage() {
  const db = getDb();

  const bills = db
    .prepare(
      `SELECT b.*, p.name AS patient_name, p.patient_code, a.appointment_code
       FROM bills b
       JOIN patients p ON b.patient_id = p.id
       LEFT JOIN appointments a ON b.appointment_id = a.id
       ORDER BY b.id DESC`
    )
    .all()
    .map((row) => ({ ...row })) as unknown as BillRow[];

  const patients = (
    db.prepare('SELECT id, patient_code, name FROM patients ORDER BY name ASC').all() as Array<{
      id: number;
      patient_code: string;
      name: string;
    }>
  ).map((p) => ({ id: p.id, label: `${p.name} (${p.patient_code})` }));

  const appointments = (
    db
      .prepare(
        `SELECT a.id, a.patient_id, a.appointment_code, p.name AS patient_name, d.consultation_fee
         FROM appointments a
         JOIN patients p ON a.patient_id = p.id
         JOIN doctors d ON a.doctor_id = d.id
         ORDER BY a.id DESC`
      )
      .all() as Array<{
      id: number;
      patient_id: number;
      appointment_code: string;
      patient_name: string;
      consultation_fee: number;
    }>
  ).map((a) => ({
    id: a.id,
    patient_id: a.patient_id,
    label: `${a.appointment_code} - ${a.patient_name}`,
    consultation_fee: a.consultation_fee,
  }));

  return (
    <PageShell>
      <BillingManager initialBills={bills} patients={patients} appointments={appointments} />
    </PageShell>
  );
}
