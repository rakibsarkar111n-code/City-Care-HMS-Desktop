'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Hospital } from 'lucide-react';
import { LogoutButton } from './LogoutButton';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/patients', label: 'Patients' },
  { href: '/doctors', label: 'Doctors' },
  { href: '/appointments', label: 'Appointments' },
  { href: '/billing', label: 'Billing' },
];

export function Navbar({ adminName = 'Admin' }: { adminName?: string }) {
  const pathname = usePathname();

  return (
    <nav className="bg-white shadow-sm border-b border-slate-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link href="/dashboard" className="flex items-center space-x-2">
            <Hospital className="w-7 h-7 text-teal-600" />
            <div>
              <span className="text-slate-900 font-bold text-lg tracking-tight block leading-none">
                City Care
              </span>
              <span className="text-[10px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full uppercase tracking-wider">
                Desktop HMS
              </span>
            </div>
          </Link>

          <div className="flex items-center space-x-1">
            {NAV_ITEMS.map((item) => {
              const active = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3 py-2 rounded-full text-sm font-semibold ${
                    active
                      ? 'text-teal-700 bg-teal-50'
                      : 'text-slate-600 hover:text-teal-600 hover:bg-slate-50'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          <div className="flex items-center space-x-3 pl-4 border-l border-slate-200">
            <span className="text-sm font-medium text-slate-600">{adminName}</span>
            <LogoutButton />
          </div>
        </div>
      </div>
    </nav>
  );
}
