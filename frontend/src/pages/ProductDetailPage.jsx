import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
  ShoppingBag,
  Zap,
  Truck,
  RotateCcw,
  ShieldCheck,
  ChevronRight,
  Plus,
  Minus,
  Check,
  Loader2,
  ArrowLeft,
  Star,
  AlertTriangle,
  Heart,
  FileText,
} from 'lucide-react';
import API from '../services/api';
import RatingBadge from '../components/RatingBadge';
import ProductSpecs from '../components/ProductSpecs';
import { getProductSubcategory } from '../utils/categories';
import { addToCart } from '../redux/cartSlice';
import { useAuth } from '../hooks/useAuth';
import { addRecentlyViewed } from '../utils/recentlyViewed';

export const ProductDetailPage = ({ onOpenCart }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user, isAdmin, isWishlisted, toggleWishlist } = useAuth();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [addedToast, setAddedToast] = useState(false);
  const [aiSummary, setAiSummary] = useState(null);
  const [summarizing, setSummarizing] = useState(false);

  // Customer Review Form State
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');

  const handleSummarizeReviews = async () => {
    try {
      setSummarizing(true);
      const res = await API.post(`/ai/summarize-reviews/${id}`);
      if (res.data.success) {
        setAiSummary(res.data.data);
      }
    } catch (err) {
      console.error('Failed to summarize reviews', err);
    } finally {
      setSummarizing(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewError('');
    setReviewSuccess('');

    if (!reviewComment.trim()) {
      setReviewError('Please write a review comment before submitting.');
      return;
    }

    try {
      setSubmittingReview(true);
      const res = await API.post(`/products/${id}/reviews`, {
        rating: reviewRating,
        comment: reviewComment.trim(),
      });

      if (res.data.success) {
        setReviewComment('');
        setReviewRating(5);
        setReviewSuccess('Thank you! Your review has been published.');
        setAiSummary(null);

        // Refresh product rating & reviews list
        const updated = await API.get(`/products/${id}`);
        if (updated.data.success) {
          setProduct(updated.data.product);
          setReviews(updated.data.reviews || []);
        }
      }
    } catch (err) {
      setReviewError(err.response?.data?.message || 'Failed to submit review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError('');
        const res = await API.get(`/products/${id}`);
        if (res.data.success) {
          setProduct(res.data.product);
          setReviews(res.data.reviews || []);
          addRecentlyViewed(res.data.product);
        } else {
          setError('Product not found.');
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load product details.');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  const handleQuantityChange = (delta) => {
    if (!product) return;
    const newQty = quantity + delta;
    if (newQty >= 1 && newQty <= (product.stock || 1)) {
      setQuantity(newQty);
    }
  };

  const handleAddToCart = () => {
    if (!product || product.stock === 0) return;

    dispatch(
      addToCart({
        _id: product._id,
        name: product.name,
        price: product.price,
        image_url: product.image_url,
        category: product.category,
        stock: product.stock,
        qty: quantity,
      })
    );

    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 3000);
    if (onOpenCart) onOpenCart();
  };

  const handleBuyNow = () => {
    if (!product || product.stock === 0) return;

    dispatch(
      addToCart({
        _id: product._id,
        name: product.name,
        price: product.price,
        image_url: product.image_url,
        category: product.category,
        stock: product.stock,
        qty: quantity,
      })
    );

    if (onOpenCart) onOpenCart();
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex flex-col items-center justify-center bg-[#f8fafc]">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mb-3" />
        <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">
          Loading Product Details...
        </p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex flex-col items-center justify-center p-4 bg-[#f8fafc]">
        <div className="text-center max-w-md bg-white p-8 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="w-12 h-12 rounded-full bg-red-50 text-red-500 flex items-center justify-center mx-auto mb-4">
            <RotateCcw className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">Product Not Found</h2>
          <p className="text-xs text-slate-500 mb-6">{error || 'The requested product could not be located.'}</p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-semibold hover:bg-slate-800 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Store</span>
          </Link>
        </div>
      </div>
    );
  }

  const originalPrice = Math.round(product.price * 1.25);
  const discountPercent = Math.round(((originalPrice - product.price) / originalPrice) * 100);

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 selection:bg-slate-900 selection:text-white pb-16">
      {/* Toast Notification */}
      {addedToast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-slate-900 text-white text-xs font-semibold shadow-xl border border-slate-800 animate-in fade-in slide-in-from-bottom-5">
          <div className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center shrink-0">
            <Check className="w-3 h-3 text-white" />
          </div>
          <span>Added {quantity} unit(s) of "{product.name}" to cart!</span>
        </div>
      )}

      {/* Breadcrumb Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
        <nav className="flex items-center gap-2 text-xs font-medium text-slate-500">
          <Link to="/" className="hover:text-slate-900 transition-colors">
            Store
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="capitalize">{product.category}</span>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span>{getProductSubcategory(product)}</span>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-slate-900 font-semibold truncate max-w-xs sm:max-w-md">
            {product.name}
          </span>
        </nav>
      </div>

      {/* Main Product Showcase Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden p-6 sm:p-10 lg:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
            
            {/* Left Column: High-Res Image & Guarantee Badges (5 cols) */}
            <div className="lg:col-span-5 flex flex-col justify-between">
              <div>
                {/* Image Frame */}
                <div className="product-photo-frame relative aspect-square w-full rounded-2xl bg-slate-50 border border-slate-100/90 overflow-hidden flex items-center justify-center p-8 group">
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="max-h-full max-w-full object-contain group-hover:scale-[1.03] transition-transform duration-300 ease-out"
                  />
                  {/* Category Pill Tag */}
                  <span className="absolute top-4 left-4 px-3 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider bg-white/95 backdrop-blur-xs text-slate-800 border border-slate-200 shadow-2xs">
                    {product.category} • {getProductSubcategory(product)}
                  </span>

                  {/* Stock Status Pill */}
                  <div className="absolute bottom-4 left-4">
                    {product.stock > 0 ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        In Stock ({product.stock} units)
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-600 border border-red-200/80">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                        Out of Stock
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* 3 Apple/D2C Trust Guarantees */}
              <div className="grid grid-cols-3 gap-3 mt-6 pt-6 border-t border-slate-100">
                <div className="p-3 rounded-xl bg-slate-50/70 border border-slate-200/60 text-center">
                  <Truck className="w-4 h-4 text-indigo-600 mx-auto mb-1.5" />
                  <span className="block text-[11px] font-bold text-slate-900">Free Express</span>
                  <span className="block text-[10px] text-slate-500">2-3 Business Days</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50/70 border border-slate-200/60 text-center">
                  <RotateCcw className="w-4 h-4 text-indigo-600 mx-auto mb-1.5" />
                  <span className="block text-[11px] font-bold text-slate-900">7-Day Return</span>
                  <span className="block text-[10px] text-slate-500">No Questions Asked</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50/70 border border-slate-200/60 text-center">
                  <ShieldCheck className="w-4 h-4 text-indigo-600 mx-auto mb-1.5" />
                  <span className="block text-[11px] font-bold text-slate-900">1 Year Brand</span>
                  <span className="block text-[10px] text-slate-500">Official Warranty</span>
                </div>
              </div>
            </div>

            {/* Right Column: Title, Pricing, Specs, CTAs (7 cols) */}
            <div className="lg:col-span-7 flex flex-col justify-between">
              <div>
                {/* Rating, Review Counter & Save Device Toggle */}
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <RatingBadge rating={product.rating} />
                    <span className="text-xs text-slate-500 font-medium">
                      Based on {product.numReviews || 0} verified customer reviews
                    </span>
                  </div>
                  {!isAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        if (!user) {
                          navigate(`/login?redirect=/product/${product._id}`);
                          return;
                        }
                        toggleWishlist(product._id);
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                        isWishlisted?.(product._id)
                          ? 'bg-rose-50 border-rose-200 text-rose-600'
                          : 'bg-white border-slate-200 text-slate-600 hover:border-rose-200 hover:text-rose-500'
                      }`}
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${
                          isWishlisted?.(product._id) ? 'fill-rose-500 text-rose-500' : ''
                        }`}
                      />
                      <span>{isWishlisted?.(product._id) ? 'Saved' : 'Save Device'}</span>
                    </button>
                  )}
                </div>

                {/* Product Title */}
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 leading-snug">
                  {product.name}
                </h1>

                {/* Price Display */}
                <div className="mt-4 flex items-baseline gap-3">
                  <span className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
                    ₹{product.price?.toLocaleString('en-IN')}
                  </span>
                  <span className="text-base text-slate-400 line-through">
                    ₹{originalPrice.toLocaleString('en-IN')}
                  </span>
                  <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-indigo-50 text-indigo-600 border border-indigo-200/60">
                    {discountPercent}% OFF
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Inclusive of all local taxes & free nationwide insured shipping
                </p>

                {/* Product Description */}
                <div className="mt-6">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-2">
                    Product Overview
                  </h4>
                  <p className="text-sm text-slate-600 leading-relaxed font-normal whitespace-pre-wrap">
                    {product.description}
                  </p>
                </div>

                {/* Technical Specifications Micro-Component */}
                <ProductSpecs
                  productId={product._id}
                  specs={product.specs}
                  category={product.category}
                  productName={product.name}
                />
              </div>

              {/* Purchase Actions Container */}
              <div className="mt-8 pt-6 border-t border-slate-100">
                {isAdmin ? (
                  <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <ShieldCheck className="w-5 h-5 text-indigo-600 shrink-0" />
                      <div>
                        <p className="text-xs font-bold text-slate-900">
                          Admin Mode — Purchasing Disabled
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Cart &amp; checkout are reserved for customer accounts.
                        </p>
                      </div>
                    </div>
                    <Link
                      to="/admin"
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors shrink-0"
                    >
                      <span>Manage in Admin Panel</span>
                    </Link>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                    {/* Quantity Selector */}
                    <div className="flex items-center justify-between sm:justify-start border border-slate-200 rounded-xl bg-slate-50/70 p-1">
                      <button
                        onClick={() => handleQuantityChange(-1)}
                        disabled={quantity <= 1 || product.stock === 0}
                        className="w-9 h-9 rounded-lg bg-white border border-slate-200/80 flex items-center justify-center text-slate-700 hover:bg-slate-100 disabled:opacity-40 transition-colors cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-12 text-center text-sm font-bold text-slate-900">
                        {quantity}
                      </span>
                      <button
                        onClick={() => handleQuantityChange(1)}
                        disabled={quantity >= product.stock || product.stock === 0}
                        className="w-9 h-9 rounded-lg bg-white border border-slate-200/80 flex items-center justify-center text-slate-700 hover:bg-slate-100 disabled:opacity-40 transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Add to Cart CTA */}
                    <button
                      onClick={handleAddToCart}
                      disabled={product.stock === 0}
                      className="flex-1 py-3 px-6 rounded-lg bg-white hover:bg-slate-50 border border-slate-900 text-slate-900 font-semibold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>Add to Cart</span>
                    </button>

                    {/* Buy Now CTA */}
                    <button
                      onClick={handleBuyNow}
                      disabled={product.stock === 0}
                      className="flex-1 py-3 px-6 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <Zap className="w-4 h-4" />
                      <span>Buy Now</span>
                    </button>
                  </div>
                )}
              </div>

            </div>
          </div>
        </div>

        {/* Customer Reviews Section */}
        <div className="mt-12 bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-10 shadow-xs">
          <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Customer Ratings & Reviews</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Authentic feedback from verified ShopNest buyers
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="text-right">
                <span className="text-2xl font-black text-slate-900">
                  {product.rating ? Number(product.rating).toFixed(1) : '0'}
                </span>
                <span className="text-xs text-slate-400"> / 5.0</span>
              </div>
            </div>
          </div>

          {/* AI Review Summary Box */}
          <div className="mb-6 p-5 rounded-xl bg-slate-50/80 border border-slate-200/80">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 text-slate-800 font-bold text-xs uppercase tracking-wider">
                <FileText className="w-4 h-4 text-slate-600" />
                <span>Customer Review Summary</span>
              </div>

              {!aiSummary && (
                <button
                  onClick={handleSummarizeReviews}
                  disabled={summarizing}
                  className="px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  {summarizing ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <FileText className="w-3.5 h-3.5" />
                  )}
                  <span>{summarizing ? 'Summarizing...' : 'Summarize Reviews'}</span>
                </button>
              )}
            </div>

            {aiSummary ? (
              <div className="space-y-3 mt-3">
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
                  "{aiSummary.summary}"
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {/* Pros */}
                  <div className="p-3 rounded-lg bg-emerald-50/80 border border-emerald-200/60">
                    <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-emerald-800 mb-1.5">
                      <Check className="w-3.5 h-3.5" />
                      Key Highlights (Pros)
                    </span>
                    <ul className="text-xs text-emerald-950 space-y-1">
                      {aiSummary.pros?.map((p, i) => (
                        <li key={i}>• {p}</li>
                      ))}
                    </ul>
                  </div>
                  {/* Cons */}
                  <div className="p-3 rounded-lg bg-amber-50/80 border border-amber-200/60">
                    <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-amber-800 mb-1.5">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Considerations (Cons)
                    </span>
                    <ul className="text-xs text-amber-950 space-y-1">
                      {aiSummary.cons?.length > 0 ? (
                        aiSummary.cons.map((c, i) => <li key={i}>• {c}</li>)
                      ) : (
                        <li>• No major complaints reported by verified buyers</li>
                      )}
                    </ul>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                Click "Summarize with AI" to generate an instant unbiased overview of all customer feedback using Gemini AI.
              </p>
            )}
          </div>

          {/* Write a Review Form (Customers Only) */}
          {!isAdmin && (
            <div className="mb-8 p-5 rounded-2xl bg-slate-50/70 border border-slate-200/80">
              <h4 className="text-sm font-bold text-slate-900 mb-1">Write a Customer Review</h4>
              <p className="text-xs text-slate-500 mb-4">
                Share your experience with this device to help other buyers.
              </p>

              {!user ? (
                <Link
                  to={`/login?redirect=/product/${id}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors"
                >
                  <span>Sign in as Customer to Review</span>
                </Link>
              ) : (
                <form onSubmit={handleReviewSubmit} className="space-y-3 text-xs">
                  {reviewError && (
                    <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-medium">
                      {reviewError}
                    </div>
                  )}
                  {reviewSuccess && (
                    <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 font-medium">
                      {reviewSuccess}
                    </div>
                  )}

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1.5">Your Rating</label>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRating(star)}
                          className="p-1 rounded-lg hover:bg-amber-50 transition-colors cursor-pointer"
                          title={`${star} Star${star > 1 ? 's' : ''}`}
                        >
                          <Star
                            className={`w-5 h-5 ${
                              star <= reviewRating
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-slate-300'
                            }`}
                          />
                        </button>
                      ))}
                      <span className="ml-2 text-xs font-bold text-slate-700">
                        {reviewRating} / 5
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1.5">Your Review</label>
                    <textarea
                      rows="3"
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="Write your honest thoughts about build quality, battery, and performance..."
                      className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl focus:border-indigo-600 focus:outline-hidden text-slate-900 leading-relaxed"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    {submittingReview ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Submitting...</span>
                      </>
                    ) : (
                      <span>Submit Review</span>
                    )}
                  </button>
                </form>
              )}
            </div>
          )}

          {reviews && reviews.length > 0 ? (
            <div className="space-y-4">
              {reviews.map((rev, index) => (
                <div
                  key={index}
                  className="p-4 rounded-2xl bg-slate-50/70 border border-slate-100 flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center">
                        {rev.user?.name ? rev.user.name[0].toUpperCase() : 'U'}
                      </div>
                      <span className="text-xs font-bold text-slate-900">
                        {rev.user?.name || 'Verified Buyer'}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-amber-500">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed pl-9">
                    {rev.comment}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10">
              <div className="w-12 h-12 rounded-full bg-slate-50 text-slate-400 flex items-center justify-center mx-auto mb-3">
                <Star className="w-6 h-6 text-slate-400" />
              </div>
              <h4 className="text-sm font-bold text-slate-800">No Reviews Yet</h4>
              <p className="text-xs text-slate-500 mt-1">
                Be the first verified buyer to review this product!
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;
