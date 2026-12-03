import { PageShell } from '@/components/PageShell';
import { PatientsManager, Patient } from '@/components/PatientsManager';
import { getDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default function PatientsPage() {
  const db = getDb();
  const patients = db
    .prepare('SELECT * FROM patients ORDER BY id DESC')
    .all()
    .map((row) => ({ ...row })) as unknown as Patient[];

  return (
    <PageShell>
      <PatientsManager initialPatients={patients} />
    </PageShell>
  );
}
