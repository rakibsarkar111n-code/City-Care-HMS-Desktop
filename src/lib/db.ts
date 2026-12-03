import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import bcrypt from 'bcryptjs';

const globalForDb = globalThis as unknown as {
  hmsSingleton?: DatabaseConnection;
};

export function getDbPath(): string {
  return process.env.HMS_DB_PATH || path.join(process.cwd(), 'database', 'hms.db');
}

/**
 * Singleton Pattern (Creational):
 * Guarantees a single shared SQLite database connection across the application.
 */
export class DatabaseConnection {
  private static instance: DatabaseConnection | null = null;
  private connection: DatabaseSync;
  private dbPath: string;

  private constructor(targetPath: string) {
    this.dbPath = targetPath;
    if (targetPath !== ':memory:') {
      fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    }
    this.connection = new DatabaseSync(targetPath);
    this.connection.exec('PRAGMA foreign_keys = ON;');
    initializeSchema(this.connection);
    seedDefaultData(this.connection);
  }

  public static getInstance(): DatabaseConnection {
    const targetPath = getDbPath();
    const existing = globalForDb.hmsSingleton || DatabaseConnection.instance;

    if (existing && existing.dbPath === targetPath) {
      return existing;
    }

    if (existing) {
      existing.close();
    }

    const created = new DatabaseConnection(targetPath);
    DatabaseConnection.instance = created;
    globalForDb.hmsSingleton = created;
    return created;
  }

  public getConnection(): DatabaseSync {
    return this.connection;
  }

  public close(): void {
    this.connection.close();
    DatabaseConnection.instance = null;
    globalForDb.hmsSingleton = undefined;
  }

  public static closeInstance(): void {
    const existing = globalForDb.hmsSingleton || DatabaseConnection.instance;
    if (existing) {
      existing.close();
    }
  }
}

export function getDb(): DatabaseSync {
  return DatabaseConnection.getInstance().getConnection();
}

export function closeDb(): void {
  DatabaseConnection.closeInstance();
}

export function initializeSchema(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      admin_code TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS patients (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      patient_code TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      age INTEGER NOT NULL,
      gender TEXT NOT NULL,
      phone TEXT NOT NULL,
      address TEXT DEFAULT '',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS doctors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      doctor_code TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      department TEXT NOT NULL,
      phone TEXT NOT NULL,
      consultation_fee REAL NOT NULL DEFAULT 500,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS appointments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      appointment_code TEXT UNIQUE NOT NULL,
      patient_id INTEGER NOT NULL,
      doctor_id INTEGER NOT NULL,
      appointment_date TEXT NOT NULL,
      time_slot TEXT NOT NULL,
      reason TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'Booked',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
      FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS bills (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      bill_code TEXT UNIQUE NOT NULL,
      patient_id INTEGER NOT NULL,
      appointment_id INTEGER,
      consultation_fee REAL NOT NULL DEFAULT 0,
      service_fee REAL NOT NULL DEFAULT 0,
      discount REAL NOT NULL DEFAULT 0,
      total_fee REAL NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'Unpaid',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      paid_at TEXT,
      FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
      FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE SET NULL
    );
  `);
}

export function seedDefaultData(db: DatabaseSync) {
  const adminCount = db.prepare('SELECT COUNT(*) as count FROM admins').get() as { count: number };
  if (adminCount.count === 0) {
    const hash = bcrypt.hashSync('123456', 10);
    db.prepare(
      'INSERT INTO admins (admin_code, name, email, password_hash) VALUES (?, ?, ?, ?)'
    ).run('ADM-0001', 'Super Admin', 'admin@hospital.com', hash);
  }

  const doctorCount = db.prepare('SELECT COUNT(*) as count FROM doctors').get() as { count: number };
  if (doctorCount.count === 0) {
    const insertDoc = db.prepare(
      'INSERT INTO doctors (doctor_code, name, department, phone, consultation_fee) VALUES (?, ?, ?, ?, ?)'
    );
    insertDoc.run('DOC-0001', 'Dr. Ayesha Rahman', 'Cardiology', '01711000001', 800);
    insertDoc.run('DOC-0002', 'Dr. Tariq Hasan', 'Medicine', '01711000002', 500);
    insertDoc.run('DOC-0003', 'Dr. Nadia Karim', 'Pediatrics', '01711000003', 600);
  }

  const patientCount = db.prepare('SELECT COUNT(*) as count FROM patients').get() as { count: number };
  if (patientCount.count === 0) {
    const insertPat = db.prepare(
      'INSERT INTO patients (patient_code, name, age, gender, phone, address) VALUES (?, ?, ?, ?, ?, ?)'
    );
    insertPat.run('PAT-0001', 'Rahim Uddin', 34, 'Male', '01811000001', 'Dhanmondi, Dhaka');
    insertPat.run('PAT-0002', 'Fatema Begum', 28, 'Female', '01811000002', 'Uttara, Dhaka');
  }

  const apptCount = db.prepare('SELECT COUNT(*) as count FROM appointments').get() as { count: number };
  if (apptCount.count === 0) {
    const today = new Date().toISOString().slice(0, 10);
    db.prepare(
      'INSERT INTO appointments (appointment_code, patient_id, doctor_id, appointment_date, time_slot, reason, status) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).run('APT-0001', 1, 1, today, '10:00 AM', 'Regular heart checkup', 'Booked');
  }

  const billCount = db.prepare('SELECT COUNT(*) as count FROM bills').get() as { count: number };
  if (billCount.count === 0) {
    db.prepare(
      'INSERT INTO bills (bill_code, patient_id, appointment_id, consultation_fee, service_fee, discount, total_fee, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    ).run('BILL-0001', 1, 1, 800, 200, 0, 1000, 'Unpaid');
  }
}

export function generateNextCode(
  db: DatabaseSync,
  table: 'admins' | 'patients' | 'doctors' | 'appointments' | 'bills',
  prefix: string
): string {
  const row = db.prepare(`SELECT COALESCE(MAX(id), 0) as maxId FROM ${table}`).get() as { maxId: number };
  const nextNumber = row.maxId + 1;
  return `${prefix}-${String(nextNumber).padStart(4, '0')}`;
}
