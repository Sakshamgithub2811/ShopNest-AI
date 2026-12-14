import { CheckCircle2, Package, Truck, Home, AlertCircle } from 'lucide-react';

export const OrderTimeline = ({ status = 'Processing' }) => {
  if (status === 'Cancelled') {
    return (
      <div className="flex items-center gap-2.5 p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-xs font-semibold">
        <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
        <span>This order was cancelled. Any refund has been processed to your source account.</span>
      </div>
    );
  }

  const steps = [
    { key: 'Confirmed', label: 'Confirmed', icon: CheckCircle2, desc: 'Payment verified' },
    { key: 'Processing', label: 'Processing', icon: Package, desc: 'Packed at warehouse' },
    { key: 'Shipped', label: 'Shipped', icon: Truck, desc: 'Out for delivery' },
    { key: 'Delivered', label: 'Delivered', icon: Home, desc: 'At your doorstep' },
  ];

  const getStepIndex = (st) => {
    switch (st) {
      case 'Processing':
        return 1;
      case 'Shipped':
        return 2;
      case 'Delivered':
        return 3;
      default:
        return 0;
    }
  };

  const currentIdx = getStepIndex(status);

  return (
    <div className="w-full py-2">
      <div className="relative flex items-center justify-between">
        {/* Progress Line */}
        <div className="absolute left-6 right-6 top-4 -translate-y-1/2 h-0.5 bg-slate-200 -z-0">
          <div
            className="h-full bg-emerald-500 transition-all duration-500 ease-in-out"
            style={{ width: `${(currentIdx / (steps.length - 1)) * 100}%` }}
          />
        </div>

        {/* Steps */}
        {steps.map((step, idx) => {
          const Icon = step.icon;
          const isDone = idx <= currentIdx;
          const isCurrent = idx === currentIdx;

          return (
            <div key={step.key} className="flex flex-col items-center z-10 text-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${
                  isDone
                    ? 'bg-emerald-600 text-white shadow-xs ring-4 ring-emerald-50'
                    : 'bg-white text-slate-400 border-2 border-slate-200'
                } ${isCurrent ? 'ring-indigo-100 ring-4' : ''}`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <span
                className={`text-[11px] font-bold mt-1.5 ${
                  isDone ? 'text-slate-900' : 'text-slate-400'
                }`}
              >
                {step.label}
              </span>
              <span className="text-[10px] text-slate-400 hidden sm:block mt-0.5">
                {step.desc}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default OrderTimeline;
