import type { Role } from '@hotel-asset/contracts';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../lib/auth';

/** Renders child routes only for signed-in users (optionally with a given role). */
export function ProtectedRoute({ role }: { role?: Role }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="p-8 text-slate-500">Loading…</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return <Outlet />;
}
