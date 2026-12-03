'use client';

import { useRouter } from 'next/navigation';

export function LogoutButton({ className }: { className?: string }) {
  const router = useRouter();

  const handleLogout = async () => {
    await fetch('/api/auth', { method: 'DELETE' });
    router.push('/login');
    router.refresh();
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      className={
        className ||
        'text-red-600 hover:text-white hover:bg-red-600 bg-red-50 px-3 py-1.5 rounded-full text-xs font-bold shadow-sm'
      }
    >
      Logout
    </button>
  );
}
