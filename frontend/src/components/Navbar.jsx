import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  ShoppingCart,
  User,
  ShieldCheck,
  MessageSquare,
  Package,
  Heart,
  ChevronDown,
  LogOut,
  LayoutDashboard,
  Sun,
  Moon,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../context/ThemeContext';

export const Navbar = ({ onOpenAiChat, onOpenCart }) => {
  const { user, isAdmin, wishlistIds = [], logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const totalQuantity = useSelector((state) => state.cart.totalQuantity);
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-50 w-full backdrop-blur-md bg-white/85 border-b border-slate-200/80 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center font-bold text-sm">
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
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200/80 text-slate-800 border border-slate-200/80 text-[11px] font-semibold transition-colors cursor-pointer"
          >
            <MessageSquare className="w-3.5 h-3.5 text-slate-600" />
            <span>Assistant</span>
          </button>
        </nav>

        {/* Right Section: Theme Toggle + Guest/Logged-in Account Controls */}
        <div className="flex items-center gap-2.5">
          {/* Dark / Light Mode Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="w-9 h-9 rounded-lg flex items-center justify-center border border-slate-200/80 bg-slate-50/90 hover:bg-slate-100 text-slate-700 transition-colors cursor-pointer"
          >
            {isDark ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-600" />
            )}
          </button>

          {user ? (
            <div
              ref={dropdownRef}
              className="relative"
              onMouseEnter={() => setMenuOpen(true)}
              onMouseLeave={() => setMenuOpen(false)}
            >
              {/* Single Clean Account Pill in Header */}
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg bg-slate-50/90 hover:bg-slate-100 border border-slate-200/80 transition-colors cursor-pointer"
                aria-expanded={menuOpen}
                aria-haspopup="menu"
              >
                <div className="w-7 h-7 rounded-lg bg-slate-900 text-white flex items-center justify-center text-xs font-bold shrink-0 overflow-hidden">
                  {user.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    user.name?.charAt(0)?.toUpperCase() || <User className="w-3.5 h-3.5" />
                  )}
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-xs font-semibold text-slate-900 leading-tight">
                    {user.name?.split(' ')[0]}
                  </span>
                  {isAdmin ? (
                    <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider flex items-center gap-0.5 leading-tight">
                      <ShieldCheck className="w-2.5 h-2.5" /> Admin
                    </span>
                  ) : (
                    <span className="text-[10px] text-slate-400 leading-tight">Customer</span>
                  )}
                </div>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
                    menuOpen ? 'rotate-180 text-slate-700' : ''
                  }`}
                />
              </button>

              {/* Hover / Click Dropdown Popover */}
              {menuOpen && (
                <div className="absolute right-0 top-full pt-2 w-60 z-50">
                  <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xl py-2 overflow-hidden">
                    {/* User Identity Header */}
                    <div className="px-4 py-2.5 border-b border-slate-100 bg-slate-50/60">
                      <p className="text-xs font-bold text-slate-900 truncate">{user.name}</p>
                      <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                    </div>

                    <div className="py-1.5 px-1.5 space-y-0.5 text-xs">
                      {/* Profile */}
                      <Link
                        to="/profile"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center justify-between px-3 py-2 rounded-xl text-slate-700 hover:bg-slate-100 hover:text-slate-900 font-medium transition-colors"
                      >
                        <span className="flex items-center gap-2.5">
                          <User className="w-4 h-4 text-slate-500" />
                          <span>My Profile</span>
                        </span>
                      </Link>

                      {isAdmin ? (
                        <Link
                          to="/admin"
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center justify-between px-3 py-2 rounded-xl text-indigo-700 hover:bg-indigo-50 font-semibold transition-colors"
                        >
                          <span className="flex items-center gap-2.5">
                            <LayoutDashboard className="w-4 h-4 text-indigo-600" />
                            <span>Admin Panel</span>
                          </span>
                        </Link>
                      ) : (
                        <>
                          {/* Cart / Bag */}
                          <button
                            type="button"
                            onClick={() => {
                              setMenuOpen(false);
                              onOpenCart();
                            }}
                            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-slate-700 hover:bg-slate-100 hover:text-slate-900 font-medium transition-colors cursor-pointer"
                          >
                            <span className="flex items-center gap-2.5">
                              <ShoppingCart className="w-4 h-4 text-slate-500" />
                              <span>My Cart</span>
                            </span>
                            {totalQuantity > 0 && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-900 text-white">
                                {totalQuantity}
                              </span>
                            )}
                          </button>

                          {/* Saved Devices / Wishlist */}
                          <Link
                            to="/wishlist"
                            onClick={() => setMenuOpen(false)}
                            className="flex items-center justify-between px-3 py-2 rounded-xl text-slate-700 hover:bg-rose-50/70 hover:text-rose-700 font-medium transition-colors"
                          >
                            <span className="flex items-center gap-2.5">
                              <Heart
                                className={`w-4 h-4 ${
                                  wishlistIds.length > 0
                                    ? 'text-rose-500 fill-rose-500'
                                    : 'text-slate-500'
                                }`}
                              />
                              <span>Saved Devices</span>
                            </span>
                            {wishlistIds.length > 0 && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500 text-white">
                                {wishlistIds.length}
                              </span>
                            )}
                          </Link>

                          {/* My Orders */}
                          <Link
                            to="/orders"
                            onClick={() => setMenuOpen(false)}
                            className="flex items-center justify-between px-3 py-2 rounded-xl text-slate-700 hover:bg-slate-100 hover:text-slate-900 font-medium transition-colors"
                          >
                            <span className="flex items-center gap-2.5">
                              <Package className="w-4 h-4 text-slate-500" />
                              <span>My Orders</span>
                            </span>
                          </Link>
                        </>
                      )}
                    </div>

                    {/* Sign Out */}
                    <div className="pt-1.5 mt-1 border-t border-slate-100 px-1.5">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              {/* Guest Cart Trigger */}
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

              <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                <Link
                  to="/login"
                  className="px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-3.5 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                >
                  Sign Up
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
