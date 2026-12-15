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

export const HeroBanner = ({ onSelectCategory }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [catalogProducts, setCatalogProducts] = useState([]);
  const touchStartX = useRef(null);

  useEffect(() => {
    let ignore = false;
    const loadFeatured = async () => {
      try {
        const { data } = await API.get('/products?category=Electronics&limit=24');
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

  const slidesWithProducts = useMemo(() => {
    return PROMO_SLIDES.map((slide) => {
      if (catalogProducts.length === 0) return { ...slide, products: [] };
      const matched = catalogProducts.filter(
        (p) => getProductSubcategory(p) === slide.subcategory
      );
      return {
        ...slide,
        hasExactMatch: matched.length > 0,
        products: (matched.length > 0 ? matched : catalogProducts).slice(0, 2),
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

                {/* Right Live Featured Product Cards Showcase */}
                <div className="lg:col-span-5 flex items-center justify-center lg:justify-end gap-3 sm:gap-4">
                  {slide.products.map((item) => (
                    <Link
                      key={item._id}
                      to={`/product/${item._id}`}
                      className="group w-40 sm:w-44 bg-white rounded-xl p-3 shadow-md border border-slate-200/80 transition-all duration-300 hover:-translate-y-1 flex flex-col"
                    >
                      <div className="product-photo-frame h-28 sm:h-32 w-full rounded-lg bg-slate-50 flex items-center justify-center p-2 overflow-hidden mb-2.5">
                        <img
                          src={item.image_url}
                          alt={item.name}
                          className="max-h-full max-w-full object-contain group-hover:scale-[1.03] transition-transform duration-300"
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
                  ))}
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
