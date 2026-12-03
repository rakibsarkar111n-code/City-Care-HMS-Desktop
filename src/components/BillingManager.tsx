'use client';

import { useState } from 'react';
import { Plus, Search, CheckCircle2, Clock, X } from 'lucide-react';
import { calculateTotalFee, summarizeBills } from '@/lib/billing';

export interface BillRow {
  id: number;
  bill_code: string;
  patient_id: number;
  appointment_id: number | null;
  consultation_fee: number;
  service_fee: number;
  discount: number;
  total_fee: number;
  status: string;
  created_at: string;
  paid_at: string | null;
  patient_name: string;
  patient_code: string;
  appointment_code: string | null;
}

interface PatientOption {
  id: number;
  label: string;
}

interface AppointmentOption {
  id: number;
  patient_id: number;
  label: string;
  consultation_fee: number;
}

export function BillingManager({
  initialBills,
  patients,
  appointments,
}: {
  initialBills: BillRow[];
  patients: PatientOption[];
  appointments: AppointmentOption[];
}) {
  const [bills, setBills] = useState<BillRow[]>(initialBills);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    patient_id: patients[0]?.id ? String(patients[0].id) : '',
    appointment_id: '',
    consultation_fee: '500',
    service_fee: '0',
    discount: '0',
    status: 'Unpaid',
  });

  const liveTotal = calculateTotalFee(
    Number(form.consultation_fee),
    Number(form.service_fee),
    Number(form.discount)
  );

  const loadBills = async () => {
    const res = await fetch('/api/bills');
    if (res.ok) {
      const data = await res.json();
      setBills(data.bills);
    }
  };

  const handleAppointmentPick = (apptId: string) => {
    const match = appointments.find((a) => String(a.id) === apptId);
    if (match) {
      setForm({
        ...form,
        appointment_id: apptId,
        patient_id: String(match.patient_id),
        consultation_fee: String(match.consultation_fee),
      });
    } else {
      setForm({ ...form, appointment_id: '' });
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = await fetch('/api/bills', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        patient_id: Number(form.patient_id),
        appointment_id: form.appointment_id ? Number(form.appointment_id) : null,
        consultation_fee: Number(form.consultation_fee),
        service_fee: Number(form.service_fee),
        discount: Number(form.discount),
        status: form.status,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Could not generate bill.');
      return;
    }

    setShowForm(false);
    await loadBills();
  };

  const toggleStatus = async (bill: BillRow) => {
    const nextStatus = bill.status === 'Paid' ? 'Unpaid' : 'Paid';
    const res = await fetch(`/api/bills/${bill.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      await loadBills();
    }
  };

  const filtered = bills.filter((b) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      b.bill_code.toLowerCase().includes(q) ||
      b.patient_name.toLowerCase().includes(q) ||
      b.patient_code.toLowerCase().includes(q)
    );
  });

  const { paidRevenue, unpaidTotal } = summarizeBills(filtered);

  return (
    <div className="space-y-6">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Billing Management</h1>
          <p className="text-sm text-slate-500">
            Generate patient bills, calculate total fees, and update Paid / Unpaid status.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search bill or patient..."
              className="pl-9 pr-4 py-2 rounded-lg border border-slate-200 bg-white text-sm"
            />
          </div>

          <div className="bg-white px-4 py-2 rounded-lg border border-slate-200 text-sm">
            <span className="text-slate-500">Paid: </span>
            <span className="font-bold text-teal-700">৳{paidRevenue}</span>
          </div>
          <div className="bg-white px-4 py-2 rounded-lg border border-slate-200 text-sm">
            <span className="text-slate-500">Unpaid: </span>
            <span className="font-bold text-red-600">৳{unpaidTotal}</span>
          </div>

          <button
            type="button"
            onClick={() => {
              setError('');
              setShowForm(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#153B6E] text-white text-sm font-semibold hover:bg-[#112a52]"
          >
            <Plus className="w-4 h-4" /> Generate Bill
          </button>
        </div>
      </div>

      {showForm && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold text-slate-800">Generate New Bill</h2>
            <button type="button" onClick={() => setShowForm(false)} className="text-slate-400 hover:text-slate-600">
              <X className="w-5 h-5" />
            </button>
          </div>

          {error && <p className="mb-4 text-sm text-red-600 bg-red-50 p-2 rounded">{error}</p>}

          <form onSubmit={handleGenerate} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Link Appointment (Optional)
              </label>
              <select
                value={form.appointment_id}
                onChange={(e) => handleAppointmentPick(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
              >
                <option value="">-- Direct Bill --</option>
                {appointments.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Patient *</label>
              <select
                required
                value={form.patient_id}
                onChange={(e) => setForm({ ...form, patient_id: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
              >
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Initial Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
              >
                <option value="Unpaid">Unpaid</option>
                <option value="Paid">Paid</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Consultation Fee (৳)</label>
              <input
                type="number"
                min={0}
                required
                value={form.consultation_fee}
                onChange={(e) => setForm({ ...form, consultation_fee: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Service / Hospital Fee (৳)</label>
              <input
                type="number"
                min={0}
                required
                value={form.service_fee}
                onChange={(e) => setForm({ ...form, service_fee: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Discount (৳)</label>
              <input
                type="number"
                min={0}
                required
                value={form.discount}
                onChange={(e) => setForm({ ...form, discount: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-slate-100">
              <div className="text-base font-bold text-slate-800">
                Calculated Total Fee: <span className="text-teal-700 text-xl">৳{liveTotal}</span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-teal-600 text-white text-sm font-semibold hover:bg-teal-700"
                >
                  Create Bill
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase">Bill Code</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase">Patient</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase">Appt Ref</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase">Breakdown</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase">Total</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase">Status</th>
                <th className="px-6 py-3 text-right text-xs font-bold text-slate-500 uppercase">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-sm text-slate-500">
                    No billing records found.
                  </td>
                </tr>
              ) : (
                filtered.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 text-xs font-bold text-slate-600">{b.bill_code}</td>
                    <td className="px-6 py-4 text-sm font-semibold text-slate-800">
                      {b.patient_name}{' '}
                      <span className="text-xs font-normal text-slate-500">({b.patient_code})</span>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-600">{b.appointment_code || 'Direct'}</td>
                    <td className="px-6 py-4 text-xs text-slate-500">
                      Consult ৳{b.consultation_fee} + Service ৳{b.service_fee} − Disc ৳{b.discount}
                    </td>
                    <td className="px-6 py-4 text-sm font-bold text-slate-900">৳{b.total_fee}</td>
                    <td className="px-6 py-4 text-sm">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                          b.status === 'Paid'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {b.status === 'Paid' ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <Clock className="w-3.5 h-3.5" />
                        )}
                        {b.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => toggleStatus(b)}
                        className={`px-3 py-1.5 rounded text-xs font-semibold ${
                          b.status === 'Paid'
                            ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                            : 'bg-teal-600 text-white hover:bg-teal-700'
                        }`}
                      >
                        {b.status === 'Paid' ? 'Mark Unpaid' : 'Mark Paid'}
                      </button>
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
