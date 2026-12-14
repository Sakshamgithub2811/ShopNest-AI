import { useState, useEffect } from 'react';
import { Loader2, Search, ChevronLeft, ChevronRight, ArrowUpDown, Cpu } from 'lucide-react';
import API from '../services/api';
import HeroBanner from '../components/HeroBanner';
import ProductCard from '../components/ProductCard';

export const HomePage = ({ onOpenCart }) => {
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [sortBy, setSortBy] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError('');

        const params = new URLSearchParams({
          page: String(page),
          limit: '12',
          category: 'Electronics',
        });

        if (debouncedSearch.trim()) {
          params.append('keyword', debouncedSearch.trim());
        }
        if (sortBy) {
          params.append('sort', sortBy);
        }

        const res = await API.get(`/products?${params.toString()}`);
        if (res.data?.products) {
          setProducts(res.data.products);
          setTotalPages(res.data.totalPages || 1);
          setTotalProducts(res.data.totalProducts || 0);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to connect to backend server.');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [page, debouncedSearch, sortBy]);

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 pb-20 selection:bg-slate-900 selection:text-white">
      {/* 1. Hero Showcase Banner */}
      <HeroBanner />

      {/* 2. Catalog Section */}
      <section id="catalog" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 mb-1 block">
              Electronics Catalog ({totalProducts} Items)
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Featured Electronics
            </h2>
          </div>

          {/* Search, Sort & Electronics Tag */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative w-full sm:w-60">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search electronics..."
                className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs focus:border-indigo-600 focus:outline-hidden text-slate-900 shadow-xs"
              />
            </div>

            <div className="relative flex items-center">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setPage(1);
                }}
                className="pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:border-indigo-600 focus:outline-hidden shadow-xs cursor-pointer"
              >
                <option value="">Latest Arrivals</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </div>

            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-slate-900 text-white shadow-xs">
              <Cpu className="w-3.5 h-3.5 text-indigo-400" />
              <span>Electronics Only</span>
            </span>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="py-24 flex flex-col items-center justify-center gap-3 text-slate-400">
            <Loader2 className="w-8 h-8 animate-spin text-slate-900" />
            <p className="text-xs font-medium">Fetching electronics hardware from MongoDB Atlas...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs text-center max-w-md mx-auto">
            {error}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && products.length === 0 && (
          <div className="py-16 text-center bg-white rounded-2xl border border-slate-200/80 shadow-xs">
            <p className="text-sm font-bold text-slate-800">
              {debouncedSearch ? 'No matching electronics found' : 'No electronics products listed yet'}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {debouncedSearch
                ? 'Try searching with a different keyword.'
                : 'Add products from the Admin Panel (/admin) to populate the store.'}
            </p>
          </div>
        )}

        {/* 3D Products Grid */}
        {!loading && !error && products.length > 0 && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {products.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  onAddToCart={onOpenCart}
                />
              ))}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="mt-12 flex items-center justify-center gap-2">
                <button
                  onClick={() => {
                    setPage((p) => Math.max(1, p - 1));
                    window.scrollTo({ top: 450, behavior: 'smooth' });
                  }}
                  disabled={page === 1}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-xs"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>

                <div className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold shadow-xs">
                  Page {page} of {totalPages}
                </div>

                <button
                  onClick={() => {
                    setPage((p) => Math.min(totalPages, p + 1));
                    window.scrollTo({ top: 450, behavior: 'smooth' });
                  }}
                  disabled={page === totalPages}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-xs"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {/* Footer */}
      <footer className="mt-20 border-t border-slate-200/80 pt-10 text-center text-xs text-slate-400">
        <p>ShopNest • Curated Electronics Store • Powered by Gemini AI</p>
      </footer>
    </div>
  );
};

export default HomePage;
