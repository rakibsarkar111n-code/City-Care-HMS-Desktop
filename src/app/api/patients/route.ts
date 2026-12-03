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
  let patients = db.prepare('SELECT * FROM patients ORDER BY id DESC').all() as Array<Record<string, unknown>>;

  if (query) {
    patients = patients.filter(
      (p) =>
        String(p.name).toLowerCase().includes(query) ||
        String(p.patient_code).toLowerCase().includes(query) ||
        String(p.phone).toLowerCase().includes(query)
    );
  }

  return NextResponse.json({ patients });
}

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const db = getDb();
    const patientCode = generateNextCode(db, 'patients', 'PAT');

    const record = RecordFactory.createRecord('patient', patientCode, {
      name: String(body.name || ''),
      age: Number(body.age),
      gender: String(body.gender || ''),
      phone: String(body.phone || ''),
      address: String(body.address || ''),
    });

    const result = db
      .prepare('INSERT INTO patients (patient_code, name, age, gender, phone, address) VALUES (?, ?, ?, ?, ?, ?)')
      .run(record.patient_code, record.name, record.age, record.gender, record.phone, record.address);

    const patient = db.prepare('SELECT * FROM patients WHERE id = ?').get(result.lastInsertRowid);
    return NextResponse.json({ patient }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to create patient.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
