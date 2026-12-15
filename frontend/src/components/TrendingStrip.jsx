import { useState, useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp } from 'lucide-react';
import API from '../services/api';
import { getProductSubcategory } from '../utils/categories';

const DealCard = ({ item, onDragGuard }) => (
  <Link
    to={`/product/${item._id}`}
    draggable={false}
    onClick={(e) => {
      if (onDragGuard?.()) e.preventDefault();
    }}
    className="group w-44 sm:w-48 bg-white rounded-xl p-3 border border-slate-200/80 hover:border-slate-300 shadow-2xs hover:shadow-md transition-all duration-300 hover:-translate-y-0.5 flex flex-col select-none"
  >
    <div className="product-photo-frame h-28 sm:h-32 w-full rounded-lg bg-slate-50 flex items-center justify-center p-2.5 overflow-hidden mb-2.5">
      <img
        src={item.image_url}
        alt={item.name}
        draggable={false}
        className="max-h-full max-w-full object-contain group-hover:scale-[1.03] transition-transform duration-300 pointer-events-none"
      />
    </div>
    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
      {getProductSubcategory(item)}
    </span>
    <p className="text-xs font-bold text-slate-900 line-clamp-1 mt-0.5 group-hover:text-indigo-600 transition-colors">
      {item.name}
    </p>
    <div className="flex items-center justify-between mt-1.5 pt-1.5 border-t border-slate-100">
      <span className="text-xs font-extrabold text-slate-900">
        ₹{item.price?.toLocaleString('en-IN')}
      </span>
      <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
        {item.stock > 0 ? 'In Stock' : 'Sold Out'}
      </span>
    </div>
  </Link>
);

export const TrendingStrip = () => {
  const [products, setProducts] = useState([]);
  const scrollerRef = useRef(null);
  const pausedRef = useRef(false);
  const lastManualInputRef = useRef(0);
  const floatPosRef = useRef(0);
  const dragState = useRef({ active: false, startX: 0, startScrollLeft: 0, moved: false });

  useEffect(() => {
    let ignore = false;
    const loadDeals = async () => {
      try {
        const { data } = await API.get('/products?category=Electronics&limit=20');
        if (!ignore && data?.products) {
          setProducts(data.products);
        }
      } catch {
        // Silently skip strip if fetch fails
      }
    };
    loadDeals();
    return () => {
      ignore = true;
    };
  }, []);

  const repeatedProducts = useMemo(() => {
    if (products.length <= 1) return products;
    return [...products, ...products, ...products];
  }, [products]);

  const wrapLoopPosition = (pos, el) => {
    if (!el || products.length <= 1) return pos;
    const setWidth = el.scrollWidth / 3;
    if (!setWidth) return pos;
    if (pos < setWidth * 0.4) return pos + setWidth;
    if (pos > setWidth * 1.6) return pos - setWidth;
    return pos;
  };

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || products.length <= 1) return;

    const initTimer = requestAnimationFrame(() => {
      if (el.scrollWidth) {
        const startPos = el.scrollWidth / 3;
        el.scrollLeft = startPos;
        floatPosRef.current = startPos;
      }
    });

    let rafId;
    let lastTime = performance.now();

    const step = (now) => {
      const dt = Math.min(48, now - lastTime);
      lastTime = now;

      const recentlyTouched = Date.now() - lastManualInputRef.current < 1200;
      if (!pausedRef.current && !dragState.current.active && !recentlyTouched) {
        floatPosRef.current = wrapLoopPosition(floatPosRef.current + (dt * 48) / 1000, el);
        el.scrollLeft = floatPosRef.current;
      } else {
        floatPosRef.current = el.scrollLeft;
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(initTimer);
      cancelAnimationFrame(rafId);
    };
  }, [products.length]);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || products.length <= 1) return;

    const handleWheel = (e) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 0) {
        e.preventDefault();
        lastManualInputRef.current = Date.now();
        const nextPos = wrapLoopPosition(el.scrollLeft + e.deltaX, el);
        el.scrollLeft = nextPos;
        floatPosRef.current = nextPos;
      }
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [products.length]);

  if (products.length < 2) return null;

  const handleMouseDown = (e) => {
    const el = scrollerRef.current;
    if (!el) return;
    dragState.current = {
      active: true,
      startX: e.pageX,
      startScrollLeft: el.scrollLeft,
      moved: false,
    };
  };

  const handleMouseMove = (e) => {
    if (!dragState.current.active || !scrollerRef.current) return;
    const dx = e.pageX - dragState.current.startX;
    if (Math.abs(dx) > 5) dragState.current.moved = true;
    lastManualInputRef.current = Date.now();
    const nextPos = wrapLoopPosition(dragState.current.startScrollLeft - dx, scrollerRef.current);
    scrollerRef.current.scrollLeft = nextPos;
    floatPosRef.current = nextPos;
  };

  const stopDrag = () => {
    dragState.current.active = false;
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-slate-100 border border-slate-200/80 flex items-center justify-center text-slate-700">
            <TrendingUp className="w-4 h-4 text-indigo-600" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-tight">
              Trending Electronics Showcase
            </h3>
            <p className="text-[11px] text-slate-500">
              Auto-scrolling live inventory — swipe left or right with two fingers to browse
            </p>
          </div>
        </div>
      </div>

      <div
        ref={scrollerRef}
        onMouseEnter={() => {
          pausedRef.current = true;
        }}
        onMouseLeave={() => {
          pausedRef.current = false;
          stopDrag();
        }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={stopDrag}
        onTouchStart={() => {
          lastManualInputRef.current = Date.now();
        }}
        onTouchMove={() => {
          lastManualInputRef.current = Date.now();
        }}
        onScroll={(e) => {
          if (Date.now() - lastManualInputRef.current < 1500) {
            const wrapped = wrapLoopPosition(e.currentTarget.scrollLeft, e.currentTarget);
            if (Math.abs(wrapped - e.currentTarget.scrollLeft) > 1) {
              e.currentTarget.scrollLeft = wrapped;
            }
            floatPosRef.current = wrapped;
          }
        }}
        className="hero-marquee-viewport no-scrollbar w-full overflow-x-auto py-2 cursor-grab active:cursor-grabbing"
      >
        <div className="flex w-max">
          {repeatedProducts.map((item, idx) => (
            <div key={`${item._id}-${idx}`} className="shrink-0 pr-3.5">
              <DealCard item={item} onDragGuard={() => dragState.current.moved} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TrendingStrip;
