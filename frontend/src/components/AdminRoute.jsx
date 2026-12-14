import { Navigate, Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, LogIn } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export const AdminRoute = ({ children }) => {
  const { user, isAdmin, logout } = useAuth();

  // 1. Agar logged in nahi hai toh login page par bhejo
  if (!user) {
    return <Navigate to="/login?redirect=/admin" replace />;
  }

  // 2. Agar logged in hai lekin role admin nahi hai toh 403 Forbidden dikhao
  if (!isAdmin) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-4 bg-[#f8fafc]">
        <div className="max-w-md w-full bg-white rounded-3xl border border-rose-100 p-8 shadow-xl text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-600 border border-rose-200 flex items-center justify-center mx-auto shadow-xs">
            <ShieldAlert className="w-8 h-8" />
          </div>

          <span className="text-[10px] font-bold uppercase tracking-widest text-rose-600 px-3 py-1 rounded-full bg-rose-50 border border-rose-200">
            403 Forbidden
          </span>

          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
            Admin Access Required
          </h2>

          <p className="text-xs text-slate-500 leading-relaxed">
            You are logged in as{' '}
            <strong className="text-slate-800">{user.email}</strong>, which does not
            have administrative privileges for ShopNest Control Center.
          </p>

          <div className="pt-4 space-y-2">
            <Link
              to="/"
              className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-all shadow-xs"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to Store</span>
            </Link>

            <button
              onClick={() => {
                logout();
                window.location.href = '/login?redirect=/admin';
              }}
              className="w-full py-2.5 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>Login as Admin (admin@shopnest.com)</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 3. User is valid Admin
  return children;
};

export default AdminRoute;
