import { Star } from 'lucide-react';

export const RatingBadge = ({ rating = 0, className = '' }) => {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200/80 text-amber-700 text-xs font-semibold leading-none ${className}`}
    >
      <span>{rating ? Number(rating).toFixed(1) : '0'}</span>
      <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
    </span>
  );
};

export default RatingBadge;
