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
    const age = Number(body.age);
    const gender = String(body.gender || '').trim();
    const phone = String(body.phone || '').trim();
    const address = String(body.address || '').trim();

    if (!name || !age || age <= 0 || !gender || !phone) {
      return NextResponse.json({ error: 'Name, valid age, gender, and phone are required.' }, { status: 400 });
    }

    const db = getDb();
    const result = db
      .prepare('UPDATE patients SET name = ?, age = ?, gender = ?, phone = ?, address = ? WHERE id = ?')
      .run(name, age, gender, phone, address, Number(id));

    if (result.changes === 0) {
      return NextResponse.json({ error: 'Patient not found.' }, { status: 404 });
    }

    const patient = db.prepare('SELECT * FROM patients WHERE id = ?').get(Number(id));
    return NextResponse.json({ patient });
  } catch {
    return NextResponse.json({ error: 'Failed to update patient.' }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;
  const db = getDb();
  const result = db.prepare('DELETE FROM patients WHERE id = ?').run(Number(id));

  if (result.changes === 0) {
    return NextResponse.json({ error: 'Patient not found.' }, { status: 404 });
  }

  return NextResponse.json({ message: 'Patient deleted.' });
}
