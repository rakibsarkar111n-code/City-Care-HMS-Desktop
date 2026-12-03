import { PageShell } from '@/components/PageShell';
import { DoctorsManager, Doctor } from '@/components/DoctorsManager';
import { getDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default function DoctorsPage() {
  const db = getDb();
  const doctors = db
    .prepare('SELECT * FROM doctors ORDER BY id DESC')
    .all()
    .map((row) => ({ ...row })) as unknown as Doctor[];

  return (
    <PageShell>
      <DoctorsManager initialDoctors={doctors} />
    </PageShell>
  );
}
