import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ShoppingCart, User, ShieldCheck, Sparkles, Package, Heart } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import LogoutButton from './LogoutButton';

export const Navbar = ({ onOpenAiChat, onOpenCart }) => {
  const { user, isAdmin, wishlistIds = [] } = useAuth();
  const totalQuantity = useSelector((state) => state.cart.totalQuantity);

  return (
    <header className="sticky top-0 z-50 w-full backdrop-blur-md bg-white/85 border-b border-slate-200/80 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold text-sm shadow-xs group-hover:scale-105 transition-transform">
            S
          </div>
          <div className="flex flex-col">
            <span className="text-base font-bold tracking-tight text-slate-900 leading-tight">
              Shop<span className="text-indigo-600">Nest</span>
            </span>
            <span className="text-[10px] font-medium text-slate-400 tracking-wider uppercase leading-none">
              Electronics
            </span>
          </div>
        </Link>

        {/* Center Nav Links */}
        <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
          <Link to="/" className="hover:text-slate-900 transition-colors">
            Store
          </Link>
          <a href="#catalog" className="hover:text-slate-900 transition-colors">
            Catalog
          </a>
          <button
            type="button"
            onClick={onOpenAiChat}
            className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 hover:bg-indigo-100 text-indigo-600 border border-indigo-200/60 text-[11px] font-semibold transition-all cursor-pointer shadow-2xs hover:scale-105 active:scale-95"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-500 animate-pulse" />
            <span>Gemini AI</span>
          </button>
        </nav>

        {/* Right Section: Cart & User Auth */}
        <div className="flex items-center gap-3">
          {/* Cart Icon / Drawer Trigger (Customers & Guests only; hidden for Admin) */}
          {!isAdmin && (
            <button
              type="button"
              onClick={onOpenCart}
              className="relative p-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              title="Open Bag"
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-4 h-4 bg-slate-900 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {totalQuantity || 0}
              </span>
            </button>
          )}

          {/* User Auth Display */}
          {user ? (
            <div className="flex items-center gap-3 pl-2 border-l border-slate-200">
              <Link
                to="/profile"
                className="flex flex-col text-right px-2 py-1 rounded-lg hover:bg-slate-100 transition-colors"
                title="View & Edit Profile"
              >
                <span className="text-xs font-semibold text-slate-900 flex items-center gap-1 justify-end">
                  <User className="w-3.5 h-3.5 text-slate-500" />
                  <span className="hidden sm:inline">{user.name?.split(' ')[0]}</span>
                </span>
                {isAdmin ? (
                  <span className="hidden sm:flex text-[10px] font-bold text-indigo-600 uppercase tracking-wider items-center gap-0.5 justify-end">
                    <ShieldCheck className="w-2.5 h-2.5" /> Admin
                  </span>
                ) : (
                  <span className="hidden sm:block text-[10px] text-slate-400">Customer</span>
                )}
              </Link>

              {isAdmin && (
                <Link
                  to="/admin"
                  className="hidden lg:inline-flex items-center px-2.5 py-1 text-xs font-semibold text-indigo-600 bg-indigo-50 border border-indigo-200 rounded-lg hover:bg-indigo-100 transition-colors"
                >
                  Admin
                </Link>
              )}

              {/* Saved Devices / Wishlist Link (Customer only) */}
              {!isAdmin && (
                <Link
                  to="/wishlist"
                  className="relative inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-rose-50 hover:text-rose-600 rounded-lg transition-colors"
                  title="Saved Devices (Wishlist)"
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${
                      wishlistIds.length > 0 ? 'text-rose-500 fill-rose-500' : 'text-slate-600'
                    }`}
                  />
                  <span className="hidden sm:inline">Saved</span>
                  {wishlistIds.length > 0 && (
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-rose-500 text-white">
                      {wishlistIds.length}
                    </span>
                  )}
                </Link>
              )}

              {/* My Orders Link (Customer only; Admin manages orders in /admin) */}
              {!isAdmin && (
                <Link
                  to="/orders"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                  title="My Orders"
                >
                  <Package className="w-3.5 h-3.5 text-slate-600" />
                  <span className="hidden sm:inline">Orders</span>
                </Link>
              )}

              {/* Standalone Logout Button */}
              <LogoutButton />
            </div>
          ) : (
            <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
              <Link
                to="/login"
                className="px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="px-3.5 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-xl shadow-xs transition-all cursor-pointer"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
