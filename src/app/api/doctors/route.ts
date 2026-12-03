import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { generateNextCode, getDb } from '@/lib/db';
import { RecordFactory } from '@/patterns/RecordFactory';

export async function GET(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const query = (searchParams.get('q') || '').trim().toLowerCase();

  const db = getDb();
  let doctors = db.prepare('SELECT * FROM doctors ORDER BY id DESC').all() as Array<Record<string, unknown>>;

  if (query) {
    doctors = doctors.filter(
      (d) =>
        String(d.name).toLowerCase().includes(query) ||
        String(d.department).toLowerCase().includes(query) ||
        String(d.doctor_code).toLowerCase().includes(query) ||
        String(d.phone).toLowerCase().includes(query)
    );
  }

  return NextResponse.json({ doctors });
}

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const db = getDb();
    const doctorCode = generateNextCode(db, 'doctors', 'DOC');

    const record = RecordFactory.createRecord('doctor', doctorCode, {
      name: String(body.name || ''),
      department: String(body.department || ''),
      phone: String(body.phone || ''),
      consultation_fee: Number(body.consultation_fee),
    });

    const result = db
      .prepare('INSERT INTO doctors (doctor_code, name, department, phone, consultation_fee) VALUES (?, ?, ?, ?, ?)')
      .run(record.doctor_code, record.name, record.department, record.phone, record.consultation_fee);

    const doctor = db.prepare('SELECT * FROM doctors WHERE id = ?').get(result.lastInsertRowid);
    return NextResponse.json({ doctor }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to create doctor.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
