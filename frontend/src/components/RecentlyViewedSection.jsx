import { useState, useEffect } from 'react';
import { Clock, Trash2 } from 'lucide-react';
import ProductCard from './ProductCard';
import { getRecentlyViewed, clearRecentlyViewed } from '../utils/recentlyViewed';

export const RecentlyViewedSection = ({ onOpenCart }) => {
  const [recentProducts, setRecentProducts] = useState(() => getRecentlyViewed());

  useEffect(() => {
    const syncRecent = () => setRecentProducts(getRecentlyViewed());
    window.addEventListener('focus', syncRecent);
    window.addEventListener('storage', syncRecent);
    return () => {
      window.removeEventListener('focus', syncRecent);
      window.removeEventListener('storage', syncRecent);
    };
  }, []);

  if (recentProducts.length === 0) return null;

  const handleClear = () => {
    clearRecentlyViewed();
    setRecentProducts([]);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
      <div className="flex items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200/80 flex items-center justify-center">
            <Clock className="w-4 h-4 text-slate-600" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
              Pick Up Where You Left Off
            </span>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              Recently Viewed Devices
            </h2>
          </div>
        </div>

        <button
          type="button"
          onClick={handleClear}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-rose-600 bg-white border border-slate-200 hover:border-rose-200 transition-colors cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear History</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {recentProducts.slice(0, 4).map((product) => (
          <ProductCard key={product._id} product={product} onAddToCart={onOpenCart} />
        ))}
      </div>
    </section>
  );
};

export default RecentlyViewedSection;
