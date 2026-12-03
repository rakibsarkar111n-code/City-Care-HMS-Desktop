import Link from 'next/link';
import { PageShell } from '@/components/PageShell';
import { getDb } from '@/lib/db';
import { notificationLogger } from '@/patterns/AppointmentObserver';

export const dynamic = 'force-dynamic';

export default function DashboardPage() {
  const db = getDb();

  const patientsCount = (db.prepare('SELECT COUNT(*) as c FROM patients').get() as { c: number }).c;
  const doctorsCount = (db.prepare('SELECT COUNT(*) as c FROM doctors').get() as { c: number }).c;
  const appointmentsCount = (db.prepare('SELECT COUNT(*) as c FROM appointments').get() as { c: number }).c;
  const paidRevenue = (
    db.prepare("SELECT COALESCE(SUM(total_fee), 0) as total FROM bills WHERE status = 'Paid'").get() as {
      total: number;
    }
  ).total;
  const unpaidTotal = (
    db.prepare("SELECT COALESCE(SUM(total_fee), 0) as total FROM bills WHERE status = 'Unpaid'").get() as {
      total: number;
    }
  ).total;

  const recentAppointments = db
    .prepare(
      `SELECT a.id, a.appointment_code, a.appointment_date, a.time_slot, a.status,
              p.name AS patient_name, p.patient_code,
              d.name AS doctor_name
       FROM appointments a
       JOIN patients p ON a.patient_id = p.id
       JOIN doctors d ON a.doctor_id = d.id
       ORDER BY a.id DESC
       LIMIT 8`
    )
    .all() as Array<{
    id: number;
    appointment_code: string;
    appointment_date: string;
    time_slot: string;
    status: string;
    patient_name: string;
    patient_code: string;
    doctor_name: string;
  }>;

  const notifications = notificationLogger.getLogs();

  return (
    <PageShell>
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Admin Dashboard</h1>
            <p className="mt-1 text-sm text-slate-500">
              Overview of patients, doctors, appointments, and hospital billing.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/patients"
              className="px-4 py-2 rounded-lg text-sm font-semibold bg-[#153B6E] text-white hover:bg-[#112a52]"
            >
              Manage Patients
            </Link>
            <Link
              href="/appointments"
              className="px-4 py-2 rounded-lg text-sm font-semibold bg-teal-600 text-white hover:bg-teal-700"
            >
              Book Appointment
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm text-center">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Patients</p>
            <p className="mt-2 text-3xl font-black text-slate-800">{patientsCount}</p>
          </div>
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm text-center">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Doctors</p>
            <p className="mt-2 text-3xl font-black text-slate-800">{doctorsCount}</p>
          </div>
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm text-center">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Appointments</p>
            <p className="mt-2 text-3xl font-black text-slate-800">{appointmentsCount}</p>
          </div>
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm text-center">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Paid Revenue</p>
            <p className="mt-2 text-3xl font-black text-teal-600">৳{paidRevenue.toLocaleString()}</p>
          </div>
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm text-center">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Unpaid Bills</p>
            <p className="mt-2 text-3xl font-black text-red-600">৳{unpaidTotal.toLocaleString()}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
            <h2 className="text-lg font-bold text-slate-800">Recent Appointments</h2>
            <Link href="/appointments" className="text-sm font-semibold text-teal-600 hover:underline">
              View All
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase">Code</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase">Patient</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase">Doctor</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase">Date & Time</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentAppointments.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-sm text-slate-500">
                      No appointments scheduled yet.
                    </td>
                  </tr>
                ) : (
                  recentAppointments.map((appt) => (
                    <tr key={appt.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4 text-sm font-semibold text-slate-700">{appt.appointment_code}</td>
                      <td className="px-6 py-4 text-sm text-slate-800">
                        <span className="font-semibold">{appt.patient_name}</span>{' '}
                        <span className="text-xs text-slate-500">({appt.patient_code})</span>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-700">{appt.doctor_name}</td>
                      <td className="px-6 py-4 text-sm text-slate-700">
                        {appt.appointment_date} · <span className="text-teal-600 font-semibold">{appt.time_slot}</span>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                            appt.status === 'Booked'
                              ? 'bg-blue-50 text-blue-700'
                              : appt.status === 'Completed'
                              ? 'bg-teal-50 text-teal-700'
                              : 'bg-red-50 text-red-700'
                          }`}
                        >
                          {appt.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <h2 className="text-base font-bold text-slate-800 mb-2">
            Recent Appointment Activity
          </h2>
          {notifications.length === 0 ? (
            <p className="text-sm text-slate-500">
              No appointment changes recorded in this session yet. Book, update, or cancel an appointment to see live notifications.
            </p>
          ) : (
            <ul className="space-y-1.5 text-sm text-slate-700 font-mono">
              {notifications.slice(0, 5).map((msg, i) => (
                <li key={i} className="bg-slate-50 px-3 py-2 rounded-lg border border-slate-100">
                  {msg}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </PageShell>
  );
}
