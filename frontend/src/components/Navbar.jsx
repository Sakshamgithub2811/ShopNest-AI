import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  ShoppingCart,
  User,
  ShieldCheck,
  BotMessageSquare,
  Package,
  Heart,
  ChevronDown,
  LogOut,
  LayoutDashboard,
  Search,
  BrainCircuit,
  X,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../context/ThemeContext';
import { UserAvatar } from './UserAvatar';

const NavbarSearch = ({
  searchTerm,
  aiMode,
  onChange,
  onClear,
  onSubmit,
  onToggleAi,
  className = '',
}) => (
  <form onSubmit={onSubmit} className={`flex items-center gap-2 ${className}`}>
    <div className="relative flex-1 min-w-0">
      {aiMode ? (
        <BrainCircuit className="w-3.5 h-3.5 text-slate-700 absolute left-3 top-2.5" />
      ) : (
        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
      )}
      <input
        type="text"
        value={searchTerm}
        onChange={onChange}
        placeholder={aiMode ? 'Try: laptop under 70000...' : 'Search electronics...'}
        className={`w-full pl-8 pr-8 py-1.5 bg-white border rounded-lg text-xs focus:outline-hidden text-slate-900 transition-colors ${
          aiMode
            ? 'border-slate-500 focus:border-slate-900'
            : 'border-slate-200 focus:border-slate-500'
        }`}
      />
      {searchTerm && (
        <button
          type="button"
          onClick={onClear}
          title="Clear search"
          className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-700 cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>

    <button
      type="button"
      onClick={onToggleAi}
      title="Search naturally by budget & product type"
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer shrink-0 ${
        aiMode
          ? 'bg-slate-900 text-white border-slate-900 hover:bg-slate-800'
          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:border-slate-300'
      }`}
    >
      <BrainCircuit className="w-3.5 h-3.5" />
      <span>Smart Search</span>
    </button>
  </form>
);

export const Navbar = ({
  onOpenAiChat,
  onOpenCart,
  searchTerm = '',
  setSearchTerm,
  aiMode = false,
  setAiMode,
  onTriggerSearch,
}) => {
  const { user, isAdmin, wishlistIds = [], logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const totalQuantity = useSelector((state) => state.cart.totalQuantity);
  const navigate = useNavigate();
  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchTerm?.(val);
    if (val.trim() && location.pathname !== '/') {
      navigate('/');
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (location.pathname !== '/') {
      navigate('/');
    }
    onTriggerSearch?.();
  };

  const handleClearSearch = () => {
    setSearchTerm?.('');
  };

  const handleToggleAi = () => {
    const nextMode = !aiMode;
    setAiMode?.(nextMode);
    if (nextMode && searchTerm.trim() && location.pathname !== '/') {
      navigate('/');
    }
  };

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
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2 shrink-0 group">
          <img
            src="/logo-mark.png"
            alt="ShopNest Electronics"
            className="w-8 h-8 sm:w-9 sm:h-9 object-contain shrink-0"
          />
          <div className="flex flex-col">
            <span className="text-sm sm:text-base font-extrabold tracking-tight text-slate-900 leading-tight">
              <span className="text-[#f97316]">Shop</span>Nest
            </span>
            <span className="text-[9px] sm:text-[10px] font-medium text-slate-500 tracking-widest uppercase leading-none">
              Electronics
            </span>
          </div>
        </Link>

        {/* Top Search + Smart Search (Desktop) */}
        <NavbarSearch
          searchTerm={searchTerm}
          aiMode={aiMode}
          onChange={handleSearchChange}
          onClear={handleClearSearch}
          onSubmit={handleSearchSubmit}
          onToggleAi={handleToggleAi}
          className="hidden md:flex flex-1 max-w-md mx-2"
        />

        {/* Center Nav Links */}
        <nav className="hidden lg:flex items-center gap-5 text-xs font-semibold text-slate-600 uppercase tracking-wider shrink-0">
          <Link to="/" className="hover:text-slate-900 transition-colors">
            Store
          </Link>
          <a href="/#catalog" className="hover:text-slate-900 transition-colors">
            Catalog
          </a>
          <button
            type="button"
            onClick={onOpenAiChat}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200/80 text-slate-800 border border-slate-200/80 text-[11px] font-semibold transition-colors cursor-pointer"
          >
            <BotMessageSquare className="w-3.5 h-3.5 text-slate-600" />
            <span>Assistant</span>
          </button>
        </nav>

        {/* Right Section: Theme Toggle + Guest/Logged-in Account Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {/* Dark / Light Mode Toggle (shadcn ModeSwitcher icon) */}
          <button
            type="button"
            onClick={toggleTheme}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="w-9 h-9 rounded-lg flex items-center justify-center border border-slate-200/80 bg-slate-50/90 hover:bg-slate-100 text-slate-700 transition-colors cursor-pointer"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-4 h-4"
              aria-hidden="true"
            >
              <path stroke="none" d="M0 0h24v24H0z" fill="none" />
              <path d="M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" />
              <path d="M12 3l0 18" />
              <path d="M12 9l4.65 -4.65" />
              <path d="M12 14.3l7.37 -7.37" />
              <path d="M12 19.6l8.85 -8.85" />
            </svg>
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
                  <UserAvatar
                    src={user.avatar}
                    alt={user.name}
                    fallback={user.name?.charAt(0)?.toUpperCase() || <User className="w-3.5 h-3.5" />}
                  />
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

              <div className="flex items-center gap-1 sm:gap-2 pl-1.5 sm:pl-2 border-l border-slate-200 shrink-0">
                <Link
                  to="/login"
                  className="px-2 sm:px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 transition-colors whitespace-nowrap"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-2.5 sm:px-3.5 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  Sign Up
                </Link>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Mobile Top Search + Smart Search Bar */}
      <div className="md:hidden px-4 pb-3">
        <NavbarSearch
          searchTerm={searchTerm}
          aiMode={aiMode}
          onChange={handleSearchChange}
          onClear={handleClearSearch}
          onSubmit={handleSearchSubmit}
          onToggleAi={handleToggleAi}
          className="w-full"
        />
      </div>
    </header>
  );
};

export default Navbar;
