import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getDb } from '@/lib/db';
import { SESSION_COOKIE, getAdminSession, signSessionToken } from '@/lib/auth';

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  return NextResponse.json({ authenticated: true, admin: session });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
    }

    const db = getDb();
    const admin = db
      .prepare('SELECT id, name, email, password_hash FROM admins WHERE LOWER(email) = ?')
      .get(email) as { id: number; name: string; email: string; password_hash: string } | undefined;

    if (!admin || !bcrypt.compareSync(password, admin.password_hash)) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    const token = signSessionToken({ id: admin.id, name: admin.name, email: admin.email });
    const res = NextResponse.json({
      message: 'Login successful',
      admin: { id: admin.id, name: admin.name, email: admin.email },
    });

    res.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 8,
    });

    return res;
  } catch {
    return NextResponse.json({ error: 'Failed to log in.' }, { status: 500 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ message: 'Logged out' });
  res.cookies.set(SESSION_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
  return res;
}
