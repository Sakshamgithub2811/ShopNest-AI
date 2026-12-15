import { Link, useLocation } from 'react-router-dom';
import {
  Sparkles,
  ShieldCheck,
  Truck,
  RotateCcw,
  Cloud,
  MapPin,
  Mail,
  Cpu,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export const Footer = ({ onOpenAiChat }) => {
  const { pathname } = useLocation();
  const { isAdmin } = useAuth();

  // Hide storefront footer on auth screens & admin dashboard
  if (['/login', '/register', '/admin'].includes(pathname)) {
    return null;
  }

  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-800/80 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Column 1: Brand Identity & Description (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5 group">
              <div className="w-8 h-8 rounded-xl bg-white text-slate-950 flex items-center justify-center font-extrabold text-sm shadow-xs group-hover:scale-105 transition-transform">
                S
              </div>
              <div className="flex flex-col">
                <span className="text-base font-bold tracking-tight text-white leading-tight">
                  Shop<span className="text-indigo-400">Nest</span>
                </span>
                <span className="text-[10px] font-medium text-slate-400 tracking-wider uppercase leading-none">
                  Electronics
                </span>
              </div>
            </Link>

            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              India&apos;s curated smart electronics storefront built for flagship smartphones,
              creator workstations, and precision audio gear — powered by Gemini AI shopping
              intelligence and cryptographically verified Razorpay payments.
            </p>

            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-[11px] font-medium text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>HTTPS Secured • Deployed on Oracle Cloud</span>
            </div>
          </div>

          {/* Column 2: Storefront Navigation (2 cols) */}
          <div className="lg:col-span-2 space-y-3.5">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-white">
              Storefront
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link to="/" className="text-slate-400 hover:text-white transition-colors">
                  Home Showcase
                </Link>
              </li>
              <li>
                <a
                  href="/#catalog"
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  Electronics Catalog
                </a>
              </li>
              {isAdmin ? (
                <li>
                  <Link to="/admin" className="text-slate-400 hover:text-white transition-colors">
                    Admin Control Center
                  </Link>
                </li>
              ) : (
                <li>
                  <Link to="/orders" className="text-slate-400 hover:text-white transition-colors">
                    My Orders &amp; Tracking
                  </Link>
                </li>
              )}
              <li>
                <button
                  type="button"
                  onClick={onOpenAiChat}
                  className="inline-flex items-center gap-1.5 text-indigo-400 hover:text-indigo-300 font-semibold transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Ask NestAI Assistant</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Buyer Promises & Store Policies (3 cols) */}
          <div className="lg:col-span-3 space-y-3.5">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-white">
              Promises &amp; Security
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li className="flex items-start gap-2">
                <Truck className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                <span>Free Express Delivery on orders above ₹500</span>
              </li>
              <li className="flex items-start gap-2">
                <RotateCcw className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                <span>7-Day Hassle-Free Replacement &amp; Returns</span>
              </li>
              <li className="flex items-start gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span>Razorpay HMAC-SHA256 Encrypted Payments</span>
              </li>
              <li className="flex items-start gap-2">
                <Cloud className="w-3.5 h-3.5 text-sky-400 shrink-0 mt-0.5" />
                <span>Cloudinary Optimized WebP Media CDN</span>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact & Architecture Stack (3 cols) */}
          <div className="lg:col-span-3 space-y-3.5">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-white">
              Support &amp; Stack
            </h4>
            <div className="space-y-2 text-xs text-slate-400">
              <p className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                <span>Indore, Madhya Pradesh, India</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                <span>support@shopnest.in</span>
              </p>
            </div>

            <div className="pt-2">
              <span className="block text-[10px] uppercase tracking-wider font-bold text-slate-500 mb-2">
                Engineered With
              </span>
              <div className="flex flex-wrap gap-1.5">
                {['React 19', 'Redux Toolkit', 'Node + Express', 'MongoDB Atlas', 'Gemini AI', 'Docker'].map(
                  (tech) => (
                    <span
                      key={tech}
                      className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-[10px] font-semibold text-slate-300"
                    >
                      {tech}
                    </span>
                  )
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Meta Strip */}
        <div className="mt-10 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500">
          <p>
            © {new Date().getFullYear()} <strong className="text-slate-300">ShopNest Electronics</strong>. All rights reserved.
          </p>
          <p className="flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-indigo-400" />
            <span>Built by Saksham Shrivastava • Curated Smart Electronics</span>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
