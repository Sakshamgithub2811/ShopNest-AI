import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Package,
  Calendar,
  CheckCircle2,
  Clock,
  ShieldCheck,
  MapPin,
  ArrowRight,
  ChevronRight,
  ShoppingBag,
  CreditCard,
  Phone,
  FileText,
  Star,
  X,
  Loader2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import API from '../services/api';
import OrderTimeline from '../components/OrderTimeline';
import { downloadGstInvoice } from '../utils/invoiceGenerator';

export const MyOrdersPage = () => {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [reviewedIds, setReviewedIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Order-verified product review modal state
  const [reviewTarget, setReviewTarget] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState('');

  useEffect(() => {
    // Agar user logged in nahi hai toh login page par bhejo
    if (!user) {
      navigate('/login?redirect=/orders');
      return;
    }

    // Admin ko customer /orders ke bajaye /admin Control Center par bhejo
    if (isAdmin) {
      navigate('/admin', { replace: true });
      return;
    }

    const fetchMyOrders = async () => {
      try {
        setLoading(true);
        const { data } = await API.get('/orders/myorders');
        if (data.success) {
          setOrders(data.orders || []);
          setReviewedIds(data.reviewedProductIds || []);
        }
      } catch (err) {
        console.error('Error fetching orders:', err);
        setError(err.response?.data?.message || 'Failed to load orders. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchMyOrders();
  }, [user, isAdmin, navigate]);

  const openReviewModal = (item) => {
    setReviewTarget({
      productId: item.product,
      name: item.name,
      image_url: item.image_url,
    });
    setReviewRating(5);
    setReviewComment('');
    setReviewError('');
  };

  const handleSubmitOrderReview = async (e) => {
    e.preventDefault();
    if (!reviewTarget) return;
    if (!reviewComment.trim()) {
      setReviewError('Please write a review comment before submitting.');
      return;
    }

    try {
      setSubmittingReview(true);
      setReviewError('');
      const { data } = await API.post(`/products/${reviewTarget.productId}/reviews`, {
        rating: reviewRating,
        comment: reviewComment.trim(),
      });
      if (data.success) {
        setReviewedIds((prev) =>
          prev.includes(String(reviewTarget.productId))
            ? prev
            : [...prev, String(reviewTarget.productId)]
        );
        setReviewTarget(null);
        toast.success('Review submitted');
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to submit review.';
      setReviewError(msg);
      if (msg.toLowerCase().includes('already reviewed')) {
        setReviewedIds((prev) =>
          prev.includes(String(reviewTarget.productId))
            ? prev
            : [...prev, String(reviewTarget.productId)]
        );
      }
    } finally {
      setSubmittingReview(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Processing':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
            <Clock className="w-3.5 h-3.5" />
            Processing & QC
          </span>
        );
      case 'Shipped':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
            <Package className="w-3.5 h-3.5" />
            Shipped
          </span>
        );
      case 'Delivered':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Delivered
          </span>
        );
      case 'Cancelled':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
            Cancelled
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        {/* Breadcrumb & Header */}
        <div className="mb-8">
          <nav className="flex items-center gap-2 text-xs text-slate-500 mb-3">
            <Link to="/" className="hover:text-slate-900 transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-slate-900 font-semibold">My Orders</span>
          </nav>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Order History & Tracking
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Track live status, delivery progression, and payment receipts.
              </p>
            </div>
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 hover:border-slate-300 rounded-xl text-xs font-semibold text-slate-700 shadow-xs transition-colors self-start sm:self-auto"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Continue Shopping</span>
            </Link>
          </div>
        </div>

        {/* LOADING STATE */}
        {loading && (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="bg-white rounded-2xl border border-slate-200/80 p-6 animate-pulse space-y-4"
              >
                <div className="h-6 bg-slate-200 rounded-md w-1/3" />
                <div className="h-10 bg-slate-100 rounded-xl w-full" />
                <div className="h-16 bg-slate-100 rounded-xl w-full" />
              </div>
            ))}
          </div>
        )}

        {/* ERROR STATE */}
        {error && !loading && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-xs">
            {error}
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && !error && orders.length === 0 && (
          <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center max-w-md mx-auto shadow-xs">
            <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-4">
              <Package className="w-8 h-8" />
            </div>
            <h3 className="text-base font-bold text-slate-900">No Orders Placed Yet</h3>
            <p className="text-xs text-slate-500 mt-1.5 mb-6 leading-relaxed">
              You haven't purchased any curated smart gear yet. Check out our latest products!
            </p>
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white font-semibold text-xs hover:bg-slate-800 transition-colors shadow-xs"
            >
              <span>Explore Catalog</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {/* ORDERS LIST */}
        {!loading && !error && orders.length > 0 && (
          <div className="space-y-6">
            {orders.map((order) => {
              const formattedDate = new Date(order.createdAt).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              });

              return (
                <div
                  key={order._id}
                  className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden transition-all hover:shadow-md"
                >
                  {/* Order Card Header */}
                  <div className="p-5 sm:p-6 bg-slate-50/70 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                          Order ID
                        </span>
                        <h4 className="text-xs sm:text-sm font-bold text-slate-900 font-mono break-all">
                          #{order._id}
                        </h4>
                      </div>
                      <div className="h-7 w-px bg-slate-200 hidden sm:block" />
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                          Date Placed
                        </span>
                        <p className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          {formattedDate}
                        </p>
                      </div>
                      <div className="h-7 w-px bg-slate-200 hidden sm:block" />
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                          Total Bill
                        </span>
                        <p className="text-xs font-extrabold text-slate-900">
                          ₹{order.totalAmount?.toLocaleString('en-IN')}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <ShieldCheck className="w-3 h-3 text-emerald-600" />
                        Razorpay Paid
                      </span>
                      {getStatusBadge(order.status)}
                      <button
                        type="button"
                        onClick={() => downloadGstInvoice(order, user)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-slate-900 hover:bg-slate-800 text-white transition-colors cursor-pointer"
                        title="Download or Print GST Tax Invoice"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>GST Invoice</span>
                      </button>
                    </div>
                  </div>

                  {/* Order Progress Stepper */}
                  <div className="px-6 py-6 border-b border-slate-100 bg-white">
                    <div className="max-w-2xl mx-auto">
                      <OrderTimeline
                        status={order.status}
                        createdAt={order.createdAt}
                        deliveredAt={order.deliveredAt}
                      />
                    </div>
                  </div>

                  {/* Order Content Grid: Items + Shipping Details */}
                  <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Items List (2 cols) */}
                    <div className="lg:col-span-2 space-y-3">
                      <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Items in this package ({order.orderItems?.length || 0})
                      </h5>
                      <div className="space-y-2.5">
                        {order.orderItems?.map((item, idx) => {
                          const alreadyReviewed = reviewedIds.includes(String(item.product));
                          const canReview = order.status === 'Delivered';

                          return (
                            <div
                              key={idx}
                              className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-slate-50/70 border border-slate-100 hover:bg-slate-50 transition-colors"
                            >
                              <div className="flex items-center gap-3 min-w-0 flex-1">
                                <img
                                  src={item.image_url}
                                  alt={item.name}
                                  className="product-photo-frame w-12 h-12 rounded-lg object-contain bg-white border border-slate-200/80 p-1 shrink-0"
                                />
                                <div className="min-w-0">
                                  <Link
                                    to={`/product/${item.product}`}
                                    className="text-xs font-bold text-slate-900 hover:text-indigo-600 transition-colors line-clamp-1"
                                  >
                                    {item.name}
                                  </Link>
                                  <span className="text-[11px] text-slate-500 block mt-0.5">
                                    Qty: <strong className="text-slate-800">{item.quantity}</strong> × ₹{item.price?.toLocaleString('en-IN')}
                                  </span>
                                </div>
                              </div>

                              <div className="flex items-center gap-3 shrink-0">
                                {canReview &&
                                  (alreadyReviewed ? (
                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                      <CheckCircle2 className="w-3 h-3" />
                                      Reviewed
                                    </span>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => openReviewModal(item)}
                                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 transition-colors cursor-pointer"
                                    >
                                      <Star className="w-3 h-3 text-amber-500 fill-amber-400" />
                                      <span>Rate &amp; Review</span>
                                    </button>
                                  ))}
                                <span className="text-xs font-bold text-slate-900">
                                  ₹{(item.price * item.quantity)?.toLocaleString('en-IN')}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Shipping & Payment Summary (1 col) */}
                    <div className="lg:border-l lg:border-slate-100 lg:pl-6 space-y-4 text-xs">
                      <div>
                        <h5 className="font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-indigo-600" />
                          Delivery Address
                        </h5>
                        <div className="p-3 bg-slate-50/70 rounded-xl border border-slate-100 text-slate-700 space-y-1">
                          <p className="font-semibold text-slate-900">
                            {order.shippingAddress?.address}
                          </p>
                          <p>
                            {order.shippingAddress?.city}, {order.shippingAddress?.postalCode}
                          </p>
                          <p className="text-slate-500">{order.shippingAddress?.country || 'India'}</p>
                          <p className="pt-1 flex items-center gap-1 text-slate-600 font-medium">
                            <Phone className="w-3 h-3 text-slate-400" />
                            {order.shippingAddress?.phone}
                          </p>
                        </div>
                      </div>

                      {order.paymentInfo?.razorpay_payment_id && (
                        <div>
                          <h5 className="font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                            <CreditCard className="w-3.5 h-3.5 text-emerald-600" />
                            Payment Receipt
                          </h5>
                          <div className="p-3 bg-slate-50/70 rounded-xl border border-slate-100 space-y-1 text-[11px]">
                            <div className="flex justify-between">
                              <span className="text-slate-500">Receipt Ref:</span>
                              <span className="font-mono font-medium text-slate-800 truncate max-w-[140px]">
                                {order.paymentInfo.razorpay_payment_id}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-500">Status:</span>
                              <span className="text-emerald-600 font-bold uppercase">
                                {order.paymentInfo.status || 'Verified'}
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Rate & Review Ordered Product Modal */}
      {reviewTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setReviewTarget(null)}
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
          />
          <div className="relative bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200/80 z-10">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">Rate &amp; Review Purchased Item</h3>
              <button
                type="button"
                onClick={() => setReviewTarget(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-3 py-3 border-b border-slate-100">
              <img
                src={reviewTarget.image_url}
                alt={reviewTarget.name}
                className="product-photo-frame w-12 h-12 rounded-lg object-contain bg-white border border-slate-200 p-1 shrink-0"
              />
              <p className="text-xs font-bold text-slate-900 line-clamp-2">{reviewTarget.name}</p>
            </div>

            <form onSubmit={handleSubmitOrderReview} className="mt-4 space-y-4 text-xs">
              {reviewError && (
                <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 font-medium">
                  {reviewError}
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
                          star <= reviewRating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-2 font-bold text-slate-700">{reviewRating} / 5</span>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">Your Review</label>
                <textarea
                  rows="3"
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share your honest experience with build quality, performance, and delivery..."
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-hidden text-slate-900 leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setReviewTarget(null)}
                  className="px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-100 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="px-5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-semibold inline-flex items-center gap-2 cursor-pointer"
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
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyOrdersPage;
