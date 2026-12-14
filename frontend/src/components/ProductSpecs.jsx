import { Cpu, Zap, ShieldCheck, Wifi, BatteryCharging, Sparkles } from 'lucide-react';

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
  Accessories: [
    { label: 'Compatibility', value: 'Universal Type-C & MagSafe', icon: Wifi },
    { label: 'Material', value: 'Premium Braided & Matte Finish', icon: Cpu },
    { label: 'Safety Protection', value: 'Surge & Overheat Safeguard', icon: Zap },
    { label: 'Efficiency', value: 'GaN III Ultra Compact Tech', icon: Sparkles },
    { label: 'Durability', value: '10,000+ Bend Cycle Tested', icon: BatteryCharging },
    { label: 'Warranty', value: '1 Year Peace of Mind Warranty', icon: ShieldCheck },
  ],
  Electronics: [
    { label: 'Architecture', value: 'Precision Smart Electronics', icon: Cpu },
    { label: 'Power & Charging', value: 'USB-C PD Fast Charging Support', icon: BatteryCharging },
    { label: 'Connectivity', value: 'Bluetooth 5.3 / Wi-Fi Wireless', icon: Wifi },
    { label: 'Protection', value: 'Surge & Thermal Safeguard', icon: Zap },
    { label: 'Design Language', value: 'Minimalist D2C Hardware', icon: Sparkles },
    { label: 'Warranty Support', value: '1 Year Official Brand Warranty', icon: ShieldCheck },
  ],
  Default: [
    { label: 'Build Quality', value: 'Premium Precision Engineered', icon: Cpu },
    { label: 'Smart Tech', value: 'Next-Gen Intelligent Chipset', icon: Zap },
    { label: 'Connectivity', value: 'High Speed Modern Protocol', icon: Wifi },
    { label: 'Power Efficiency', value: 'Optimized Energy Management', icon: BatteryCharging },
    { label: 'Design Language', value: 'Minimalist D2C Ergonomics', icon: Sparkles },
    { label: 'Warranty Support', value: '1 Year Brand Warranty', icon: ShieldCheck },
  ],
};

const detectSpecKey = (category = 'Electronics', productName = '') => {
  const name = productName.toLowerCase();
  if (/(headphone|earbud|airpod|speaker|soundbar|mic|audio)/.test(name)) return 'Audio';
  if (/(watch|band|wearable|fitbit|garmin)/.test(name)) return 'Wearables';
  if (/(macbook|laptop|thinkpad|xps|zenbook|gram|blade)/.test(name)) return 'Laptops';

  const normalized = Object.keys(CATEGORY_SPECS).find(
    (key) => key.toLowerCase() === category.toLowerCase()
  );
  return normalized || 'Electronics';
};

export const ProductSpecs = ({ category = 'Electronics', productName = '' }) => {
  const specKey = detectSpecKey(category, productName);
  const specs = CATEGORY_SPECS[specKey] || CATEGORY_SPECS.Electronics || CATEGORY_SPECS.Default;

  return (
    <div className="mt-8 pt-8 border-t border-slate-200/80">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-sm font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2">
          <span>Technical Specifications</span>
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
            Verified Specs
          </span>
        </h4>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {specs.map((spec, index) => {
          const Icon = spec.icon;
          return (
            <div
              key={index}
              className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/70 flex items-start gap-3 hover:bg-white hover:border-slate-300 transition-colors"
            >
              <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0 shadow-2xs text-slate-800">
                <Icon className="w-4 h-4 text-indigo-600" />
              </div>
              <div className="min-w-0 flex-1">
                <span className="block text-[11px] font-medium text-slate-400 uppercase tracking-wide">
                  {spec.label}
                </span>
                <span className="block text-xs font-semibold text-slate-800 mt-0.5 truncate">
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

