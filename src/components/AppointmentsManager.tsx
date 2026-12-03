'use client';

import { useState } from 'react';
import { Plus, Pencil, XCircle, X } from 'lucide-react';

export interface AppointmentRow {
  id: number;
  appointment_code: string;
  patient_id: number;
  doctor_id: number;
  appointment_date: string;
  time_slot: string;
  reason: string;
  status: string;
  patient_name: string;
  patient_code: string;
  doctor_name: string;
  department: string;
}

interface OptionItem {
  id: number;
  label: string;
}

const TIME_SLOTS = [
  '09:00 AM',
  '09:30 AM',
  '10:00 AM',
  '10:30 AM',
  '11:00 AM',
  '11:30 AM',
  '12:00 PM',
  '02:00 PM',
  '02:30 PM',
  '03:00 PM',
  '03:30 PM',
];

export function AppointmentsManager({
  initialAppointments,
  patients,
  doctors,
}: {
  initialAppointments: AppointmentRow[];
  patients: OptionItem[];
  doctors: OptionItem[];
}) {
  const [appointments, setAppointments] = useState<AppointmentRow[]>(initialAppointments);
  const [statusFilter, setStatusFilter] = useState('All');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [error, setError] = useState('');

  const today = new Date().toISOString().slice(0, 10);
  const [form, setForm] = useState({
    patient_id: patients[0]?.id ? String(patients[0].id) : '',
    doctor_id: doctors[0]?.id ? String(doctors[0].id) : '',
    appointment_date: today,
    time_slot: '10:00 AM',
    reason: '',
    status: 'Booked',
  });

  const loadAppointments = async () => {
    const res = await fetch('/api/appointments');
    if (res.ok) {
      const data = await res.json();
      setAppointments(data.appointments);
    }
  };

  const openBook = () => {
    setEditingId(null);
    setForm({
      patient_id: patients[0]?.id ? String(patients[0].id) : '',
      doctor_id: doctors[0]?.id ? String(doctors[0].id) : '',
      appointment_date: today,
      time_slot: '10:00 AM',
      reason: '',
      status: 'Booked',
    });
    setError('');
    setShowForm(true);
  };

  const openEdit = (a: AppointmentRow) => {
    setEditingId(a.id);
    setForm({
      patient_id: String(a.patient_id),
      doctor_id: String(a.doctor_id),
      appointment_date: a.appointment_date,
      time_slot: a.time_slot,
      reason: a.reason || '',
      status: a.status,
    });
    setError('');
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const url = editingId ? `/api/appointments/${editingId}` : '/api/appointments';
    const method = editingId ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...form,
        patient_id: Number(form.patient_id),
        doctor_id: Number(form.doctor_id),
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Failed to save appointment.');
      return;
    }

    setShowForm(false);
    await loadAppointments();
  };

  const handleCancel = async (id: number, code: string) => {
    if (!confirm(`Cancel appointment ${code}?`)) return;
    const res = await fetch(`/api/appointments/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await loadAppointments();
    }
  };

  const filtered = appointments.filter((a) =>
    statusFilter === 'All' ? true : a.status === statusFilter
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Appointment Management</h1>
          <p className="text-sm text-slate-500">Book, view, update, or cancel patient appointments.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-700"
          >
            <option value="All">All Statuses</option>
            <option value="Booked">Booked</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>

          <button
            type="button"
            onClick={openBook}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#153B6E] text-white text-sm font-semibold hover:bg-[#112a52]"
          >
            <Plus className="w-4 h-4" /> Book Appointment
          </button>
        </div>
      </div>

      {showForm && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold text-slate-800">
              {editingId ? 'Update Appointment' : 'Book New Appointment'}
            </h2>
            <button type="button" onClick={() => setShowForm(false)} className="text-slate-400 hover:text-slate-600">
              <X className="w-5 h-5" />
            </button>
          </div>

          {error && <p className="mb-4 text-sm text-red-600 bg-red-50 p-2 rounded">{error}</p>}

          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Patient *</label>
              <select
                required
                disabled={Boolean(editingId)}
                value={form.patient_id}
                onChange={(e) => setForm({ ...form, patient_id: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white disabled:bg-slate-100"
              >
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Doctor *</label>
              <select
                required
                value={form.doctor_id}
                onChange={(e) => setForm({ ...form, doctor_id: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
              >
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Date *</label>
              <input
                type="date"
                required
                value={form.appointment_date}
                onChange={(e) => setForm({ ...form, appointment_date: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Time Slot *</label>
              <select
                value={form.time_slot}
                onChange={(e) => setForm({ ...form, time_slot: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>

            {editingId && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
                >
                  <option value="Booked">Booked</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
            )}

            <div className={editingId ? '' : 'sm:col-span-2'}>
              <label className="block text-xs font-bold text-slate-700 mb-1">Reason / Notes</label>
              <input
                type="text"
                value={form.reason}
                onChange={(e) => setForm({ ...form, reason: e.target.value })}
                placeholder="Brief reason for visit"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3 flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-teal-600 text-white text-sm font-semibold hover:bg-teal-700"
              >
                {editingId ? 'Update Appointment' : 'Confirm Booking'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase">Code</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase">Patient</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase">Doctor</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase">Date & Slot</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase">Status</th>
                <th className="px-6 py-3 text-right text-xs font-bold text-slate-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-sm text-slate-500">
                    No appointments found.
                  </td>
                </tr>
              ) : (
                filtered.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 text-xs font-bold text-slate-600">{a.appointment_code}</td>
                    <td className="px-6 py-4 text-sm font-semibold text-slate-800">
                      {a.patient_name}{' '}
                      <span className="text-xs font-normal text-slate-500">({a.patient_code})</span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-700">
                      {a.doctor_name} <span className="text-xs text-slate-500">({a.department})</span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-700">
                      {a.appointment_date} · <span className="text-teal-600 font-semibold">{a.time_slot}</span>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                          a.status === 'Booked'
                            ? 'bg-blue-50 text-blue-700'
                            : a.status === 'Completed'
                            ? 'bg-teal-50 text-teal-700'
                            : 'bg-red-50 text-red-700'
                        }`}
                      >
                        {a.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => openEdit(a)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold bg-blue-50 text-[#153B6E] hover:bg-blue-100"
                      >
                        <Pencil className="w-3.5 h-3.5" /> Update
                      </button>
                      {a.status !== 'Cancelled' && (
                        <button
                          type="button"
                          onClick={() => handleCancel(a.id, a.appointment_code)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold bg-red-50 text-red-600 hover:bg-red-100"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
