import { useState, useEffect, useMemo } from 'react';
import {
  Loader2,
  Search,
  ChevronDown,
  ArrowUpDown,
  Cpu,
  SlidersHorizontal,
  X,
  Laptop,
  Smartphone,
  Tv,
  Headphones,
} from 'lucide-react';
import API from '../services/api';
import HeroBanner from '../components/HeroBanner';
import TrendingStrip from '../components/TrendingStrip';
import TopRatedSection from '../components/TopRatedSection';
import RecentlyViewedSection from '../components/RecentlyViewedSection';
import ProductCard from '../components/ProductCard';

const CATEGORY_TABS = [
  { label: 'All Electronics', value: '', icon: Cpu },
  { label: 'Laptop', value: 'Laptop', icon: Laptop },
  { label: 'Mobile', value: 'Mobile', icon: Smartphone },
  { label: 'TV', value: 'TV', icon: Tv },
  { label: 'Audio', value: 'Audio', icon: Headphones },
];

export const HomePage = ({ onOpenCart }) => {
  const [products, setProducts] = useState([]);
  const [selectedSubcategory, setSelectedSubcategory] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [aiMode, setAiMode] = useState(false);
  const [aiIntent, setAiIntent] = useState(null);
  const [aiTriggerCount, setAiTriggerCount] = useState(0);
  const [sortBy, setSortBy] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');

  // Debounce search input (longer delay in AI mode to conserve Gemini quota)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setPage(1);
    }, aiMode ? 650 : 350);
    return () => clearTimeout(timer);
  }, [searchTerm, aiMode]);

  useEffect(() => {
    let ignore = false;

    const fetchProducts = async () => {
      try {
        if (page > 1 && !(aiMode && debouncedSearch.trim().length >= 2)) {
          setLoadingMore(true);
        } else {
          setLoading(true);
        }
        setError('');

        const trimmed = debouncedSearch.trim();

        // AI Smart Search Path
        if (aiMode && trimmed.length >= 2) {
          const aiParams = new URLSearchParams({ query: trimmed });
          if (selectedSubcategory) {
            aiParams.append('subcategory', selectedSubcategory);
          }
          const res = await API.get(`/ai/smart-search?${aiParams.toString()}`);
          if (ignore) return;
          const aiProducts = res.data?.products || [];
          setProducts(aiProducts);
          setAiIntent(res.data?.searchIntent || null);
          setTotalPages(1);
          setTotalProducts(res.data?.count ?? aiProducts.length);
          return;
        }

        // Standard Catalog Search / Browse Path (8 items = 2 rows initially, append on Show More)
        setAiIntent(null);
        const params = new URLSearchParams({
          page: String(page),
          limit: '8',
          category: 'Electronics',
        });

        if (selectedSubcategory) {
          params.append('subcategory', selectedSubcategory);
        }
        if (trimmed) {
          params.append('keyword', trimmed);
        }
        if (sortBy) {
          params.append('sort', sortBy);
        }

        const res = await API.get(`/products?${params.toString()}`);
        if (ignore) return;
        if (res.data?.products) {
          const incoming = res.data.products;
          if (page > 1) {
            setProducts((prev) => {
              const seen = new Set(prev.map((p) => p._id));
              return [...prev, ...incoming.filter((p) => !seen.has(p._id))];
            });
          } else {
            setProducts(incoming);
          }
          setTotalPages(res.data.totalPages || 1);
          setTotalProducts(res.data.totalProducts || 0);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.response?.data?.message || 'Failed to connect to backend server.');
        }
      } finally {
        if (!ignore) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    };

    fetchProducts();
    return () => {
      ignore = true;
    };
  }, [page, debouncedSearch, sortBy, aiMode, aiTriggerCount, selectedSubcategory]);

  // Apply client-side sorting when viewing AI Smart Search results
  const displayedProducts = useMemo(() => {
    if (!aiIntent || !sortBy) return products;
    const copy = [...products];
    if (sortBy === 'price-asc') return copy.sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return copy.sort((a, b) => b.price - a.price);
    if (sortBy === 'rating') return copy.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    return copy;
  }, [products, aiIntent, sortBy]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setDebouncedSearch(searchTerm);
    setPage(1);
    if (aiMode && searchTerm.trim().length >= 2) {
      setAiTriggerCount((c) => c + 1);
    }
  };

  const handleClearSearch = () => {
    setSearchTerm('');
    setDebouncedSearch('');
    setAiIntent(null);
    setPage(1);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 pb-6 selection:bg-slate-900 selection:text-white">
      {/* 1. Flipkart-Style Promotional Hero Banner */}
      <HeroBanner
        onSelectCategory={(sub) => {
          setSelectedSubcategory(sub);
          setPage(1);
        }}
      />

      {/* 2. Trending Auto-Scrolling & 2-Finger Swipeable Showcase */}
      <TrendingStrip />

      {/* 3. Recently Viewed Devices Section */}
      <RecentlyViewedSection onOpenCart={onOpenCart} />

      {/* 4. Top Rated Electronics Section */}
      <TopRatedSection onOpenCart={onOpenCart} />

      {/* 5. Featured Products Catalog Section (2 rows initially + Show More) */}
      <section id="catalog" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 mb-1 block">
              {selectedSubcategory ? `Electronics • ${selectedSubcategory}` : 'Electronics Catalog'} ({totalProducts} Items)
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              {selectedSubcategory ? `${selectedSubcategory} Collection` : 'Featured Electronics'}
            </h2>
          </div>

          {/* Search, Smart Search Toggle, Sort & Electronics Tag */}
          <div className="flex flex-wrap items-center gap-2.5">
            <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-72">
              {aiMode ? (
                <SlidersHorizontal className="w-3.5 h-3.5 text-slate-700 absolute left-3 top-2.5" />
              ) : (
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              )}
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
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
                  onClick={handleClearSearch}
                  title="Clear search"
                  className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </form>

            <button
              type="button"
              onClick={() => {
                const nextMode = !aiMode;
                setAiMode(nextMode);
                setDebouncedSearch(searchTerm);
                setPage(1);
                if (!nextMode) setAiIntent(null);
              }}
              title="Search naturally by budget & product type"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                aiMode
                  ? 'bg-slate-900 text-white border-slate-900 hover:bg-slate-800'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:border-slate-300'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Smart Search</span>
            </button>

            <div className="relative flex items-center">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setPage(1);
                }}
                className="pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 focus:border-slate-500 focus:outline-hidden cursor-pointer"
              >
                <option value="">Latest Arrivals</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </div>

            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200/80">
              <Cpu className="w-3.5 h-3.5 text-slate-500" />
              <span>Electronics Only</span>
            </span>
          </div>
        </div>

        {/* Electronics Sub-Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2 mb-6">
          {CATEGORY_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = selectedSubcategory === tab.value;
            return (
              <button
                key={tab.label}
                type="button"
                onClick={() => {
                  setSelectedSubcategory(tab.value);
                  setPage(1);
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${active ? 'opacity-85' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Smart Search Intent Banner */}
        {aiMode && aiIntent && !loading && !error && (
          <div className="mb-6 px-4 py-2.5 rounded-lg bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2 text-slate-700">
              <span className="inline-flex items-center gap-1.5 font-bold text-slate-900">
                <SlidersHorizontal className="w-3.5 h-3.5 text-slate-600" />
                Smart Search Filters:
              </span>
              {aiIntent.extractedKeywords?.length > 0 && (
                <div className="flex flex-wrap items-center gap-1">
                  {aiIntent.extractedKeywords.map((kw, idx) => (
                    <span
                      key={`${kw}-${idx}`}
                      className="px-2 py-0.5 rounded-md bg-white border border-indigo-200 text-indigo-700 font-medium"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              )}
              {aiIntent.maxPrice && (
                <span className="px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700 font-semibold">
                  Budget ≤ ₹{Number(aiIntent.maxPrice).toLocaleString('en-IN')}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                setAiMode(false);
                handleClearSearch();
              }}
              className="text-indigo-700 hover:text-indigo-900 font-semibold underline cursor-pointer"
            >
              Reset
            </button>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="py-24 flex flex-col items-center justify-center gap-3 text-slate-400">
            <Loader2 className="w-8 h-8 animate-spin text-slate-900" />
            <p className="text-xs font-medium">
              {aiMode && searchTerm.trim().length >= 2
                ? 'Analyzing your query with Gemini AI Smart Search...'
                : 'Fetching electronics hardware from MongoDB Atlas...'}
            </p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs text-center max-w-md mx-auto">
            {error}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && displayedProducts.length === 0 && (
          <div className="py-16 text-center bg-white rounded-2xl border border-slate-200/80 shadow-xs">
            <p className="text-sm font-bold text-slate-800">
              {debouncedSearch ? 'No matching electronics found' : 'No electronics products listed yet'}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {debouncedSearch
                ? aiMode
                  ? 'Try adjusting your budget or product type in AI Search.'
                  : 'Try searching with a different keyword or enable AI Search.'
                : 'Add products from the Admin Panel (/admin) to populate the store.'}
            </p>
          </div>
        )}

        {/* 3D Products Grid */}
        {!loading && !error && displayedProducts.length > 0 && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {displayedProducts.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  onAddToCart={onOpenCart}
                />
              ))}
            </div>

            {/* Flipkart / Amazon Style "Show More Products" Footer */}
            {!aiIntent && page < totalPages && (
              <div className="mt-10 flex flex-col items-center gap-3">
                <p className="text-xs text-slate-500 font-medium">
                  Showing {displayedProducts.length} of {totalProducts} products
                </p>
                <button
                  type="button"
                  onClick={() => setPage((p) => p + 1)}
                  disabled={loadingMore}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-slate-900 text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer shadow-2xs"
                >
                  {loadingMore ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Loading more products...</span>
                    </>
                  ) : (
                    <>
                      <span>Show More Products</span>
                      <ChevronDown className="w-4 h-4 text-slate-500" />
                    </>
                  )}
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
};

export default HomePage;
