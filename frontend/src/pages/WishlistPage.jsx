import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, ChevronRight, ArrowRight, ShoppingBag } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import API from '../services/api';
import ProductCard from '../components/ProductCard';

export const WishlistPage = ({ onOpenCart }) => {
  const { user, isAdmin, setWishlistIds, wishlistIds } = useAuth();
  const navigate = useNavigate();

  const [savedDevices, setSavedDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/login?redirect=/wishlist');
      return;
    }
    if (isAdmin) {
      navigate('/admin', { replace: true });
      return;
    }

    const fetchWishlist = async () => {
      try {
        setLoading(true);
        const { data } = await API.get('/auth/wishlist');
        if (data.success) {
          const list = data.wishlist || [];
          setSavedDevices(list);
          setWishlistIds(list.map((item) => String(item._id)));
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load saved devices.');
      } finally {
        setLoading(false);
      }
    };

    fetchWishlist();
  }, [user?._id, isAdmin, navigate, setWishlistIds]);

  // Reflect unheart clicks immediately in the grid
  const visibleDevices = savedDevices.filter((item) =>
    wishlistIds.includes(String(item._id))
  );

  return (
    <div className="min-h-screen bg-[#f8fafc] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Breadcrumb & Header */}
        <div className="mb-8">
          <nav className="flex items-center gap-2 text-xs text-slate-500 mb-3">
            <Link to="/" className="hover:text-slate-900 transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-slate-900 font-semibold">Saved Devices</span>
          </nav>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
                <Heart className="w-6 h-6 text-rose-500 fill-rose-500" />
                <span>Saved Devices ({visibleDevices.length})</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Your curated electronics wishlist synced across sessions.
              </p>
            </div>
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 hover:border-slate-300 rounded-xl text-xs font-semibold text-slate-700 shadow-xs transition-colors self-start sm:self-auto"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Browse Catalog</span>
            </Link>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-80 bg-white rounded-2xl border border-slate-200/80 animate-pulse"
              />
            ))}
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
            {error}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && visibleDevices.length === 0 && (
          <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center max-w-md mx-auto shadow-xs">
            <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mx-auto mb-4">
              <Heart className="w-8 h-8" />
            </div>
            <h3 className="text-base font-bold text-slate-900">No Saved Devices Yet</h3>
            <p className="text-xs text-slate-500 mt-1.5 mb-6 leading-relaxed">
              Tap the heart icon on any smartphone, laptop, or gadget to bookmark it here for later.
            </p>
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white font-semibold text-xs hover:bg-slate-800 transition-colors shadow-xs"
            >
              <span>Explore Electronics</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {/* Saved Grid */}
        {!loading && !error && visibleDevices.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {visibleDevices.map((product) => (
              <ProductCard key={product._id} product={product} onAddToCart={onOpenCart} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default WishlistPage;
