import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/auth';
import { Navbar } from './Navbar';

export async function PageShell({ children }: { children: React.ReactNode }) {
  const session = await getAdminSession();
  if (!session) {
    redirect('/login');
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar adminName={session.name} />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {children}
      </main>
    </div>
  );
}
