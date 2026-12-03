import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { getDb } from '@/lib/db';

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { id } = await params;
    const body = await req.json();
    const status = body.status === 'Paid' ? 'Paid' : 'Unpaid';
    const paidAt = status === 'Paid' ? new Date().toISOString() : null;

    const db = getDb();
    const result = db
      .prepare('UPDATE bills SET status = ?, paid_at = ? WHERE id = ?')
      .run(status, paidAt, Number(id));

    if (result.changes === 0) {
      return NextResponse.json({ error: 'Bill not found.' }, { status: 404 });
    }

    const bill = db.prepare('SELECT * FROM bills WHERE id = ?').get(Number(id));
    return NextResponse.json({ bill });
  } catch {
    return NextResponse.json({ error: 'Failed to update bill status.' }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;
  const db = getDb();
  const result = db.prepare('DELETE FROM bills WHERE id = ?').run(Number(id));

  if (result.changes === 0) {
    return NextResponse.json({ error: 'Bill not found.' }, { status: 404 });
  }

  return NextResponse.json({ message: 'Bill deleted.' });
}
