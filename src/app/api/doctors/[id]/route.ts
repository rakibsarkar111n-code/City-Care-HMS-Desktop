import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { getDb } from '@/lib/db';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { id } = await params;
    const body = await req.json();
    const name = String(body.name || '').trim();
    const department = String(body.department || '').trim();
    const phone = String(body.phone || '').trim();
    const consultationFee = Number(body.consultation_fee);

    if (!name || !department || !phone || Number.isNaN(consultationFee) || consultationFee < 0) {
      return NextResponse.json({ error: 'Name, department, phone, and valid fee are required.' }, { status: 400 });
    }

    const db = getDb();
    const result = db
      .prepare('UPDATE doctors SET name = ?, department = ?, phone = ?, consultation_fee = ? WHERE id = ?')
      .run(name, department, phone, consultationFee, Number(id));

    if (result.changes === 0) {
      return NextResponse.json({ error: 'Doctor not found.' }, { status: 404 });
    }

    const doctor = db.prepare('SELECT * FROM doctors WHERE id = ?').get(Number(id));
    return NextResponse.json({ doctor });
  } catch {
    return NextResponse.json({ error: 'Failed to update doctor.' }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;
  const db = getDb();
  const result = db.prepare('DELETE FROM doctors WHERE id = ?').run(Number(id));

  if (result.changes === 0) {
    return NextResponse.json({ error: 'Doctor not found.' }, { status: 404 });
  }

  return NextResponse.json({ message: 'Doctor deleted.' });
}
