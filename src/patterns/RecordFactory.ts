import bcrypt from 'bcryptjs';

export type HospitalRole = 'admin' | 'patient' | 'doctor';

export interface AdminRecord {
  role: 'admin';
  admin_code: string;
  name: string;
  email: string;
  password_hash: string;
}

export interface PatientRecord {
  role: 'patient';
  patient_code: string;
  name: string;
  age: number;
  gender: string;
  phone: string;
  address: string;
}

export interface DoctorRecord {
  role: 'doctor';
  doctor_code: string;
  name: string;
  department: string;
  phone: string;
  consultation_fee: number;
}

export type HospitalRecord = AdminRecord | PatientRecord | DoctorRecord;

/**
 * Factory Pattern (Creational):
 * Centralizes validation and creation of Admin, Patient, and Doctor records
 * with consistent defaults and ID formatting.
 */
export class RecordFactory {
  public static createRecord(
    role: 'admin',
    code: string,
    data: { name: string; email: string; password: string }
  ): AdminRecord;
  public static createRecord(
    role: 'patient',
    code: string,
    data: { name: string; age: number; gender: string; phone: string; address?: string }
  ): PatientRecord;
  public static createRecord(
    role: 'doctor',
    code: string,
    data: { name: string; department: string; phone: string; consultation_fee: number }
  ): DoctorRecord;
  public static createRecord(
    role: HospitalRole,
    code: string,
    data: Record<string, unknown>
  ): HospitalRecord {
    const name = String(data.name || '').trim();
    if (!name) {
      throw new Error('Name is required.');
    }

    if (role === 'admin') {
      const email = String(data.email || '').trim().toLowerCase();
      const password = String(data.password || '');
      if (!email || !password) {
        throw new Error('Admin email and password are required.');
      }
      return {
        role: 'admin',
        admin_code: code,
        name,
        email,
        password_hash: bcrypt.hashSync(password, 10),
      };
    }

    if (role === 'patient') {
      const age = Number(data.age);
      const gender = String(data.gender || '').trim();
      const phone = String(data.phone || '').trim();
      const address = String(data.address || '').trim();
      if (!age || age <= 0 || !gender || !phone) {
        throw new Error('Name, valid age, gender, and phone are required.');
      }
      return {
        role: 'patient',
        patient_code: code,
        name,
        age,
        gender,
        phone,
        address,
      };
    }

    if (role === 'doctor') {
      const department = String(data.department || '').trim();
      const phone = String(data.phone || '').trim();
      const consultationFee = Number(data.consultation_fee);
      if (!department || !phone || Number.isNaN(consultationFee) || consultationFee < 0) {
        throw new Error('Name, department, phone, and valid fee are required.');
      }
      return {
        role: 'doctor',
        doctor_code: code,
        name,
        department,
        phone,
        consultation_fee: consultationFee,
      };
    }

    throw new Error(`Unsupported role: ${role}`);
  }
}
