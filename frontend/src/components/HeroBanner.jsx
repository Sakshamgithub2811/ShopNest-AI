import { motion } from 'framer-motion';
import { Sparkles, ArrowRight, ShieldCheck, Zap } from 'lucide-react';
import FlipWords from './ui/flip-words';

const FLIP_WORDS = [
  'Smart Electronics',
  'Studio Acoustics',
  'Creator Workstations',
  'Smart Wearables',
];

export const HeroBanner = () => {
  return (
    <section className="relative overflow-hidden pt-14 pb-16 px-4 sm:px-6 lg:px-8 text-center bg-white border-b border-slate-200/80">
      {/* Aceternity Subtle Ambient Glow & Dot Grid Overlay */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-gradient-to-b from-indigo-100/60 via-purple-50/40 dark:from-indigo-500/20 dark:via-purple-500/10 to-transparent rounded-full blur-3xl" />
        <div
          className="absolute inset-0 opacity-[0.06] dark:opacity-[0.15]"
          style={{
            backgroundImage: `radial-gradient(rgba(99, 102, 241, 0.45) 1px, transparent 1px)`,
            backgroundSize: '24px 24px',
          }}
        />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto">
        {/* Animated Badge */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 border border-indigo-200/80 text-indigo-600 mb-6 shadow-2xs"
        >
          <Sparkles className="w-3.5 h-3.5 text-indigo-500 animate-pulse" />
          <span>Curated Electronics Showcase • Powered by Gemini AI</span>
        </motion.div>

        {/* Dynamic Aceternity FlipWords Headline */}
        <div className="min-h-[110px] sm:min-h-[140px] flex flex-col justify-center items-center">
          <motion.h1
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-900 leading-tight sm:leading-tight"
          >
            Precision-Engineered <br className="hidden sm:inline" />
            <FlipWords
              words={FLIP_WORDS}
              className="bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent font-black"
            />
          </motion.h1>
        </div>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-4 text-sm sm:text-base text-slate-500 max-w-2xl mx-auto leading-relaxed"
        >
          Discover studio-grade acoustics, creator computing, and smart electronics. 
          Augmented with real-time Gemini AI intelligence and instant Razorpay checkout.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-8 flex flex-wrap gap-3.5 justify-center items-center"
        >
          <a
            href="#catalog"
            className="group inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-medium text-sm transition-all shadow-sm hover:shadow-md active:scale-98 cursor-pointer"
          >
            <span>Explore Catalog</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </a>
          <div className="flex items-center gap-1.5 px-4 py-3 rounded-xl bg-slate-50 border border-slate-200/80 text-slate-700 text-xs font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>100% Genuine Hardware</span>
          </div>
        </motion.div>

        {/* Feature Highlights Strip */}
        <div className="mt-14 pt-8 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-6 text-left">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900">Gemini 2.5 Flash AI</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">Real-time smart recommendations</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900">Razorpay Encrypted</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">HMAC-SHA256 signature verification</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200 text-slate-800 flex items-center justify-center shrink-0">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900">Cloudinary Media CDN</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">Auto-optimized WebP asset delivery</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroBanner;
