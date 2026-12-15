import { useState, useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  ShieldCheck,
  Truck,
  CreditCard,
  Award,
} from 'lucide-react';
import API from '../services/api';
import { getProductSubcategory } from '../utils/categories';

const PROMO_SLIDES = [
  {
    id: 'mobile-fest',
    subcategory: 'Mobile',
    tag: 'NEW ARRIVALS • SMARTPHONES',
    title: '5G Flagship Smartphones',
    subtitle: 'Pixel, Galaxy S25, OnePlus & everyday 5G phones starting from ₹9,999.',
    cta: 'Shop Mobiles',
    bgImage: '/banners/mobile-banner.jpg',
  },
  {
    id: 'laptop-deals',
    subcategory: 'Laptop',
    tag: 'WORK & CREATOR SERIES',
    title: 'Everyday & Pro Laptops',
    subtitle: 'MacBook Air, Galaxy Book 4 & Intel Core i5 machines built for daily productivity.',
    cta: 'Shop Laptops',
    bgImage: '/banners/laptop-banner.jpg',
  },
  {
    id: 'tv-cinema',
    subcategory: 'TV',
    tag: 'HOME ENTERTAINMENT',
    title: 'Big-Screen Smart TVs',
    subtitle: 'Xiaomi, Samsung, LG & TCL smart displays with sharp HD and QLED clarity.',
    cta: 'Shop Smart TVs',
    bgImage: '/banners/tv-banner.jpg',
  },
  {
    id: 'audio-deals',
    subcategory: 'Audio',
    tag: 'STOREWIDE ELECTRONICS',
    title: 'Curated Tech & Audio',
    subtitle: 'Compare verified specs, save favorite devices & checkout securely with Razorpay.',
    cta: 'Explore Audio & Tech',
    bgImage: '/banners/audio-banner.jpg',
  },
];

const HeroDealCard = ({ item, onDragGuard }) => (
  <Link
    to={`/product/${item._id}`}
    draggable={false}
    onClick={(e) => {
      if (onDragGuard?.()) e.preventDefault();
    }}
    className="group w-40 sm:w-44 bg-white rounded-xl p-3 shadow-md border border-slate-200/80 transition-all duration-300 hover:-translate-y-1 flex flex-col select-none"
  >
    <div className="product-photo-frame h-28 sm:h-32 w-full rounded-lg bg-slate-50 flex items-center justify-center p-2 overflow-hidden mb-2.5">
      <img
        src={item.image_url}
        alt={item.name}
        draggable={false}
        className="max-h-full max-w-full object-contain group-hover:scale-[1.03] transition-transform duration-300 pointer-events-none"
      />
    </div>
    <p className="text-xs font-bold text-slate-900 line-clamp-1 group-hover:text-indigo-600 transition-colors">
      {item.name}
    </p>
    <div className="flex items-center justify-between mt-1">
      <span className="text-xs font-extrabold text-slate-900">
        ₹{item.price?.toLocaleString('en-IN')}
      </span>
      <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
        In Stock
      </span>
    </div>
  </Link>
);

const HeroMarqueeStrip = ({ products }) => {
  const scrollerRef = useRef(null);
  const pausedRef = useRef(false);
  const lastManualInputRef = useRef(0);
  const floatPosRef = useRef(0);
  const dragState = useRef({ active: false, startX: 0, startScrollLeft: 0, moved: false });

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

    // Position inside middle copy so both forward & backward 2-finger swipes wrap endlessly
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
        // Float accumulator guarantees smooth glide even on 120Hz/144Hz monitors where dt*speed < 1px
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

    // 2-finger trackpad horizontal scroll overrides Chrome Back/Forward history swipe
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

  if (products.length <= 1) {
    return (
      <div className="flex items-center justify-center lg:justify-end">
        {products.map((item) => (
          <HeroDealCard key={item._id} item={item} />
        ))}
      </div>
    );
  }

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
        // Wrap native touch momentum safely without blocking auto-scroll
        if (Date.now() - lastManualInputRef.current < 1500) {
          const wrapped = wrapLoopPosition(e.currentTarget.scrollLeft, e.currentTarget);
          if (Math.abs(wrapped - e.currentTarget.scrollLeft) > 1) {
            e.currentTarget.scrollLeft = wrapped;
          }
          floatPosRef.current = wrapped;
        }
      }}
      className="hero-marquee-viewport no-scrollbar w-full overflow-x-auto py-1 cursor-grab active:cursor-grabbing"
    >
      <div className="flex w-max">
        {repeatedProducts.map((item, idx) => (
          <div key={`${item._id}-${idx}`} className="shrink-0 pr-3">
            <HeroDealCard item={item} onDragGuard={() => dragState.current.moved} />
          </div>
        ))}
      </div>
    </div>
  );
};

export const HeroBanner = ({ onSelectCategory }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [catalogProducts, setCatalogProducts] = useState([]);
  const bannerRef = useRef(null);
  const touchStartX = useRef(null);
  const wheelAccRef = useRef(0);
  const wheelCooldownRef = useRef(0);

  useEffect(() => {
    let ignore = false;
    const loadFeatured = async () => {
      try {
        const { data } = await API.get('/products?category=Electronics&limit=50');
        if (!ignore && data?.products) {
          setCatalogProducts(data.products);
        }
      } catch {
        // Silently skip if catalog preload fails
      }
    };
    loadFeatured();
    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % PROMO_SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [paused]);

  // 2-finger trackpad horizontal swipe on banner surface switches slides smoothly
  useEffect(() => {
    const el = bannerRef.current;
    if (!el) return;

    const handleBannerWheel = (e) => {
      if (e.target.closest('.hero-marquee-viewport')) return;
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 2) return;

      e.preventDefault();
      const now = Date.now();
      if (now < wheelCooldownRef.current) return;

      wheelAccRef.current += e.deltaX;
      if (Math.abs(wheelAccRef.current) >= 45) {
        const direction = wheelAccRef.current > 0 ? 1 : -1;
        setActiveIndex((prev) => (prev + direction + PROMO_SLIDES.length) % PROMO_SLIDES.length);
        wheelAccRef.current = 0;
        wheelCooldownRef.current = now + 550;
      }
    };

    el.addEventListener('wheel', handleBannerWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleBannerWheel);
  }, []);

  const slidesWithProducts = useMemo(() => {
    return PROMO_SLIDES.map((slide) => {
      if (catalogProducts.length === 0) return { ...slide, products: [] };
      const matched = catalogProducts.filter(
        (p) => getProductSubcategory(p) === slide.subcategory
      );
      return {
        ...slide,
        hasExactMatch: matched.length > 0,
        products: (matched.length > 0 ? matched : catalogProducts).slice(0, 12),
      };
    });
  }, [catalogProducts]);

  const handleSlideCTA = (slide) => {
    if (onSelectCategory) {
      onSelectCategory(
        slide.subcategory === 'Audio' && !slide.hasExactMatch ? '' : slide.subcategory
      );
    }
    const catalogEl = document.getElementById('catalog');
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const prevSlide = () =>
    setActiveIndex((prev) => (prev - 1 + PROMO_SLIDES.length) % PROMO_SLIDES.length);
  const nextSlide = () =>
    setActiveIndex((prev) => (prev + 1) % PROMO_SLIDES.length);

  const handleTouchStart = (e) => {
    if (e.target.closest('.hero-marquee-viewport')) return;
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    if (deltaX > 45) prevSlide();
    else if (deltaX < -45) nextSlide();
    touchStartX.current = null;
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-2">
      {/* Smooth Horizontal Sliding Retail Carousel */}
      <div
        ref={bannerRef}
        className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-[#121316] shadow-sm select-none"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Sliding Flex Track (All slides stay mounted for zero-flicker GPU glides) */}
        <div
          className="flex will-change-transform transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ transform: `translate3d(-${activeIndex * 100}%, 0, 0)` }}
        >
          {slidesWithProducts.map((slide) => (
            <div key={slide.id} className="w-full shrink-0 relative overflow-hidden">
              {/* Studio Photograph Backdrop */}
              <img
                src={slide.bgImage}
                alt={slide.title}
                className="absolute inset-0 w-full h-full object-cover object-center"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(15,17,21,0.86) 0%, rgba(15,17,21,0.58) 52%, rgba(15,17,21,0.28) 100%)',
                }}
              />

              <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-6 px-6 sm:px-14 py-8 sm:py-10 min-h-[270px] sm:min-h-[310px]">
                {/* Left Copy Column */}
                <div className="lg:col-span-7 text-left space-y-3 sm:space-y-4">
                  <span className="inline-block px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest bg-white/15 text-amber-300 border border-white/20">
                    {slide.tag}
                  </span>

                  <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight leading-tight text-white">
                    {slide.title}
                  </h1>

                  <p className="text-xs sm:text-sm max-w-lg leading-relaxed text-slate-200">
                    {slide.subtitle}
                  </p>

                  <div className="pt-1 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => handleSlideCTA(slide)}
                      className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-xs sm:text-sm transition-colors cursor-pointer shadow-xs !bg-white !text-slate-950 hover:!bg-slate-100"
                    >
                      <span>{slide.cta}</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                    </button>

                    <span className="text-xs font-medium flex items-center gap-1.5 text-slate-300">
                      <Truck className="w-3.5 h-3.5 text-emerald-400" />
                      Free Insured Delivery
                    </span>
                  </div>
                </div>

                {/* Right 2-Finger Swipeable & Auto-Scrolling Product Cards Strip */}
                <div className="lg:col-span-5 w-full overflow-hidden">
                  <HeroMarqueeStrip products={slide.products} />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Left / Right Clean Retail Carousel Arrows */}
        <button
          type="button"
          onClick={prevSlide}
          aria-label="Previous Slide"
          className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 w-9 h-12 rounded-lg items-center justify-center transition-colors cursor-pointer z-20 border bg-black/45 hover:bg-black/70 text-white border-white/20"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={nextSlide}
          aria-label="Next Slide"
          className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 w-9 h-12 rounded-lg items-center justify-center transition-colors cursor-pointer z-20 border bg-black/45 hover:bg-black/70 text-white border-white/20"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Bottom Indicator Dots */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-20">
          {PROMO_SLIDES.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`Go to ${slide.title}`}
              className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                idx === activeIndex ? 'w-7 bg-white' : 'w-2 bg-white/40 hover:bg-white/70'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Store Promises Strip */}
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="px-4 py-2.5 rounded-lg bg-white border border-slate-200/80 flex items-center gap-3 shadow-2xs">
          <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
            <Award className="w-4 h-4 text-indigo-600" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-900">100% Genuine Electronics</p>
            <p className="text-[11px] text-slate-500">Official brand warranty on every device</p>
          </div>
        </div>
        <div className="px-4 py-2.5 rounded-lg bg-white border border-slate-200/80 flex items-center gap-3 shadow-2xs">
          <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-900">GST Tax Invoices</p>
            <p className="text-[11px] text-slate-500">Instant downloadable PDF bills on orders</p>
          </div>
        </div>
        <div className="px-4 py-2.5 rounded-lg bg-white border border-slate-200/80 flex items-center gap-3 shadow-2xs">
          <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
            <CreditCard className="w-4 h-4 text-slate-700" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-900">Razorpay Secure Checkout</p>
            <p className="text-[11px] text-slate-500">Encrypted UPI, Cards & NetBanking</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroBanner;
