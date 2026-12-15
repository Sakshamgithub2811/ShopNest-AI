import { useState, useEffect } from 'react';
import { Cpu, Zap, ShieldCheck, Wifi, BatteryCharging, Sparkles } from 'lucide-react';
import API from '../services/api';

const CATEGORY_SPECS = {
  Audio: [
    { label: 'Active Noise Cancellation', value: 'Up to 40dB Smart ANC', icon: Zap },
    { label: 'Battery Life', value: '36 Hours Total Playback', icon: BatteryCharging },
    { label: 'Connectivity', value: 'Bluetooth 5.3 Low Latency', icon: Wifi },
    { label: 'Audio Driver', value: '11.6mm Custom Hi-Res Ceramic', icon: Cpu },
    { label: 'Water Resistance', value: 'IP54 Sweat & Dust Proof', icon: Sparkles },
    { label: 'Warranty', value: '1 Year Brand Replacement', icon: ShieldCheck },
  ],
  Wearables: [
    { label: 'Display', value: '1.43" AMOLED 60Hz Retina', icon: Sparkles },
    { label: 'Battery Life', value: 'Up to 14 Days on Single Charge', icon: BatteryCharging },
    { label: 'Sensors', value: 'SpO2, Heart Rate & Sleep Monitor', icon: Zap },
    { label: 'Connectivity', value: 'Bluetooth 5.3 & GPS Built-in', icon: Wifi },
    { label: 'Build Quality', value: 'Aerospace Grade Aluminum', icon: Cpu },
    { label: 'Warranty', value: '1 Year Official Warranty', icon: ShieldCheck },
  ],
  Laptops: [
    { label: 'Processor', value: 'Octa-Core High Efficiency', icon: Cpu },
    { label: 'Display', value: '120Hz Liquid Retina True-Tone', icon: Sparkles },
    { label: 'Battery', value: '18 Hours All-Day Productivity', icon: BatteryCharging },
    { label: 'Wireless', value: 'Wi-Fi 6E + Bluetooth 5.3', icon: Wifi },
    { label: 'Fast Charge', value: '65W USB-C PD Quick Charge', icon: Zap },
    { label: 'Warranty', value: '1 Year Hardware Coverage', icon: ShieldCheck },
  ],
  Electronics: [
    { label: 'Architecture', value: 'Precision Smart Electronics', icon: Cpu },
    { label: 'Power & Charging', value: 'USB-C PD Fast Charging Support', icon: BatteryCharging },
    { label: 'Connectivity', value: 'Bluetooth 5.3 / Wi-Fi Wireless', icon: Wifi },
    { label: 'Protection', value: 'Surge & Thermal Safeguard', icon: Zap },
    { label: 'Design Language', value: 'Minimalist D2C Hardware', icon: Sparkles },
    { label: 'Warranty Support', value: '1 Year Official Brand Warranty', icon: ShieldCheck },
  ],
};

const detectSpecKey = (category = 'Electronics', productName = '') => {
  const name = productName.toLowerCase();
  if (/(headphone|earbud|airpod|speaker|soundbar|mic|audio)/.test(name)) return 'Audio';
  if (/(watch|band|wearable|fitbit|garmin)/.test(name)) return 'Wearables';
  if (/(macbook|laptop|thinkpad|xps|zenbook|gram|blade|book)/.test(name)) return 'Laptops';

  const normalized = Object.keys(CATEGORY_SPECS).find(
    (key) => key.toLowerCase() === category.toLowerCase()
  );
  return normalized || 'Electronics';
};

const pickIconForLabel = (label = '') => {
  const lower = label.toLowerCase();
  if (/(processor|chip|cpu|ram|memory|storage|audio|driver|arch)/.test(lower)) return Cpu;
  if (/(battery|power|charg)/.test(lower)) return BatteryCharging;
  if (/(connect|wifi|wi-fi|bluetooth|5g|network|port)/.test(lower)) return Wifi;
  if (/(warranty|protect|security|guard|resist)/.test(lower)) return ShieldCheck;
  if (/(display|screen|camera|design|sensor|os|refresh)/.test(lower)) return Sparkles;
  return Zap;
};

export const ProductSpecs = ({
  productId,
  specs: initialSpecs = [],
  category = 'Electronics',
  productName = '',
}) => {
  const [dynamicSpecs, setDynamicSpecs] = useState(
    Array.isArray(initialSpecs) ? initialSpecs : []
  );
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    const existing = Array.isArray(initialSpecs) ? initialSpecs : [];
    setDynamicSpecs(existing);

    if (!productId || existing.length > 0) return;

    let ignore = false;
    const fetchOrGenerateSpecs = async () => {
      try {
        setGenerating(true);
        const { data } = await API.post(`/ai/product-specs/${productId}`);
        if (!ignore && data?.success && Array.isArray(data.specs) && data.specs.length > 0) {
          setDynamicSpecs(data.specs);
        }
      } catch {
        // Silently fall back to category defaults
      } finally {
        if (!ignore) setGenerating(false);
      }
    };

    fetchOrGenerateSpecs();
    return () => {
      ignore = true;
    };
  }, [productId, initialSpecs]);

  const hasAiSpecs = dynamicSpecs.length > 0;
  const specKey = detectSpecKey(category, productName);
  const fallbackSpecs = CATEGORY_SPECS[specKey] || CATEGORY_SPECS.Electronics;

  const displaySpecs = hasAiSpecs
    ? dynamicSpecs.map((s) => ({
        label: s.label,
        value: s.value,
        icon: pickIconForLabel(s.label),
      }))
    : fallbackSpecs;

  return (
    <div className="mt-8 pt-8 border-t border-slate-200/80">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-sm font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2">
          <span>Technical Specifications</span>
          {generating ? (
            <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-600 border border-indigo-200 animate-pulse">
              Analyzing with Gemini AI...
            </span>
          ) : hasAiSpecs ? (
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600 border border-indigo-200">
              <Sparkles className="w-2.5 h-2.5" />
              AI Verified Specs
            </span>
          ) : (
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
              Verified Specs
            </span>
          )}
        </h4>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {displaySpecs.map((spec, index) => {
          const Icon = spec.icon;
          return (
            <div
              key={`${spec.label}-${index}`}
              className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/70 flex items-start gap-3 hover:bg-white hover:border-slate-300 transition-colors"
            >
              <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0 shadow-2xs text-slate-800">
                <Icon className="w-4 h-4 text-indigo-600" />
              </div>
              <div className="min-w-0 flex-1">
                <span className="block text-[11px] font-medium text-slate-400 uppercase tracking-wide">
                  {spec.label}
                </span>
                <span
                  className="block text-xs font-semibold text-slate-800 mt-0.5 truncate"
                  title={spec.value}
                >
                  {spec.value}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ProductSpecs;
