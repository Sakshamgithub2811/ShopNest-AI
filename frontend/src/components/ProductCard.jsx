import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { ShoppingBag, ArrowRight, Heart } from 'lucide-react';
import toast from 'react-hot-toast';
import { addToCart } from '../redux/cartSlice';
import { useAuth } from '../hooks/useAuth';
import RatingBadge from './RatingBadge';
import { getProductSubcategory } from '../utils/categories';

export const ProductCard = ({ product, onAddToCart }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, isAdmin, isWishlisted, toggleWishlist } = useAuth();

  if (!product) return null;

  const saved = isWishlisted?.(product._id);

  const handleToggleSave = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast('Sign in to save items');
      navigate('/login');
      return;
    }
    const res = await toggleWishlist(product._id);
    if (res?.success) {
      toast.success(res.isSaved ? 'Saved to wishlist' : 'Removed from wishlist');
    }
  };

  const handleAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(addToCart({ ...product, qty: 1 }));
    if (onAddToCart) onAddToCart(product);
  };

  return (
    <div className="group relative bg-white rounded-2xl p-5 border border-slate-200/80 hover:border-slate-300 shadow-xs hover:shadow-[0_16px_36px_-12px_rgba(15,23,42,0.08)] hover:-translate-y-1.5 transition-all duration-300 ease-out flex flex-col justify-between">
      <div>
        {/* Product Image Frame with Smooth Inner Zoom & Link */}
        <Link to={`/product/${product._id}`} className="block">
          <div className="product-photo-frame relative aspect-square w-full rounded-xl bg-slate-50/80 border border-slate-100/80 overflow-hidden flex items-center justify-center p-5 mb-4 cursor-pointer">
            <img
              src={product.image_url}
              alt={product.name}
              className="max-h-full max-w-full object-contain group-hover:scale-[1.03] transition-transform duration-300 ease-out"
              loading="lazy"
            />
            {product.category && (
              <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider bg-white/90 backdrop-blur-xs text-slate-700 border border-slate-200/60 shadow-2xs">
                {getProductSubcategory(product)}
              </span>
            )}
            {!isAdmin && (
              <button
                type="button"
                onClick={handleToggleSave}
                title={saved ? 'Remove from Saved Devices' : 'Save to Wishlist'}
                className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-xs border shadow-2xs transition-colors cursor-pointer ${
                  saved
                    ? 'bg-rose-50 border-rose-200 text-rose-500'
                    : 'bg-white/90 border-slate-200/60 text-slate-500 hover:text-rose-500 hover:bg-white'
                }`}
              >
                <Heart className={`w-4 h-4 ${saved ? 'fill-rose-500 text-rose-500' : ''}`} />
              </button>
            )}
          </div>
        </Link>

        {/* Rating & Reviews */}
        <div className="flex items-center gap-2 mb-2">
          <RatingBadge rating={product.rating} />
          <span className="text-slate-400 text-xs">
            ({product.numReviews || 0} reviews)
          </span>
        </div>

        {/* Product Title with Link */}
        <Link to={`/product/${product._id}`}>
          <h3 className="font-semibold text-slate-900 text-sm leading-snug line-clamp-1 group-hover:text-indigo-600 transition-colors cursor-pointer">
            {product.name}
          </h3>
        </Link>

        {/* Product Description */}
        <p className="text-xs text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">
          {product.description}
        </p>
      </div>

      {/* Pricing & Rock-Solid Add to Cart Button */}
      <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between">
        <div>
          <span className="text-[10px] uppercase font-semibold text-slate-400 block leading-tight">
            Price
          </span>
          <span className="text-base font-bold text-slate-900">
            ₹{product.price?.toLocaleString('en-IN')}
          </span>
        </div>

        {isAdmin ? (
          <Link
            to={`/product/${product._id}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-colors cursor-pointer"
          >
            <span>View</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        ) : (
          <button
            onClick={handleAdd}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default ProductCard;
