'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Hospital } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('admin@hospital.com');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Invalid credentials');
        setLoading(false);
        return;
      }

      router.push('/dashboard');
      router.refresh();
    } catch {
      setError('Unable to connect to local server.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1E4D8C] to-[#2B8B9B] flex flex-col justify-center py-12 px-4">
      <div className="mx-auto w-full max-w-[440px]">
        <div className="bg-white py-10 px-8 rounded-3xl shadow-2xl">
          <div className="flex flex-col items-center justify-center mb-8">
            <div className="flex items-center space-x-2">
              <Hospital className="w-8 h-8 text-[#153B6E]" strokeWidth={2.5} />
              <h2 className="text-2xl font-extrabold text-[#153B6E] tracking-tight">
                City Care Hospital
              </h2>
            </div>
            <p className="mt-2 text-sm font-medium text-slate-600">
              Admin Desktop Portal
            </p>
          </div>

          {error && (
            <div className="mb-4 bg-red-50 border-l-4 border-red-400 p-3 rounded" role="alert">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="email" className="block text-sm font-bold text-slate-800 mb-1">
                Admin Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@hospital.com"
                className="block w-full px-4 py-3 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#153B6E] sm:text-sm"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-bold text-slate-800 mb-1">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="block w-full px-4 py-3 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#153B6E] sm:text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-lg text-sm font-bold text-white bg-[#153B6E] hover:bg-[#112a52] disabled:opacity-50"
            >
              {loading ? 'Logging in...' : 'Login as Admin'}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-500">
            Default Admin: <span className="font-semibold text-slate-700">admin@hospital.com</span> /{' '}
            <span className="font-semibold text-slate-700">123456</span>
          </p>
        </div>
      </div>
    </div>
  );
}
