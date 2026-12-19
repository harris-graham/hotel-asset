import { NavLink, Outlet } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { useAuth } from '../lib/auth';
import { cn } from '../lib/cn';

const links = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/entities', label: 'Entities' },
  { to: '/locations', label: 'Locations' },
  { to: '/materials', label: 'Materials' },
  { to: '/inventory', label: 'Inventory' },
  { to: '/transfers', label: 'Transfers' },
  { to: '/write-offs', label: 'Write-offs' },
];

export function Layout() {
  const { user, signOut } = useAuth();
  const items = user?.role === 'admin' ? [...links, { to: '/users', label: 'Users' }] : links;

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-4 py-3">
          <span className="font-semibold">Hotel Asset</span>
          <nav className="flex flex-1 flex-wrap gap-1">
            {items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'rounded px-3 py-1.5 text-sm',
                    isActive ? 'bg-indigo-100 text-indigo-700' : 'text-slate-600 hover:bg-slate-100',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <span className="text-sm text-slate-500">{user?.username}</span>
          <Button variant="secondary" onClick={() => void signOut()}>
            Sign out
          </Button>
        </div>
      </header>
      <main className="mx-auto max-w-6xl p-4">
        <Outlet />
      </main>
    </div>
  );
}
