import { useState, useEffect } from 'react';
import { Award } from 'lucide-react';
import API from '../services/api';
import ProductCard from './ProductCard';

export const TopRatedSection = ({ onOpenCart }) => {
  const [topProducts, setTopProducts] = useState([]);

  useEffect(() => {
    let ignore = false;
    const fetchTop = async () => {
      try {
        const { data } = await API.get('/products/top');
        if (!ignore && data?.success && Array.isArray(data.products)) {
          setTopProducts(data.products);
        }
      } catch {
        // Silently ignore if top products fetch fails
      }
    };
    fetchTop();
    return () => {
      ignore = true;
    };
  }, []);

  if (topProducts.length === 0) return null;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
      <div className="flex items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200/80 flex items-center justify-center">
            <Award className="w-4 h-4 text-amber-500" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 block">
              Customer Favorites
            </span>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              Top Rated Electronics
            </h2>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {topProducts.map((product) => (
          <ProductCard key={product._id} product={product} onAddToCart={onOpenCart} />
        ))}
      </div>
    </section>
  );
};

export default TopRatedSection;
