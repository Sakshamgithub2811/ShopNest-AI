import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  X,
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  Loader2,
  Package,
  MapPin,
  Phone,
  User,
  CreditCard,
} from 'lucide-react';
import { removeFromCart, updateQuantity, clearCart } from '../redux/cartSlice';
import { useAuth } from '../hooks/useAuth';
import { loadRazorpayScript } from '../utils/loadRazorpay';
import OrderTimeline from './OrderTimeline';
import API from '../services/api';

export const CartDrawer = ({ isOpen, onClose }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, setUser } = useAuth();

  // 'cart' | 'address'
  const [step, setStep] = useState('cart');
  const [checkingOut, setCheckingOut] = useState(false);
  const [paymentSuccessData, setPaymentSuccessData] = useState(null);

  // Address Form State
  const [shippingAddress, setShippingAddress] = useState({
    name: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
    country: 'India',
  });
  const [addressError, setAddressError] = useState('');

  // Auto-fill user name and phone if available
  useEffect(() => {
    if (user) {
      setShippingAddress((prev) => ({
        ...prev,
        name: prev.name || user.name || '',
        phone: prev.phone || user.phone || '',
      }));
    }
  }, [user]);

  // Redux Store se Cart Data nikaalna
  const { cartItems, itemsPrice, shippingPrice, taxPrice, totalPrice, totalQuantity } =
    useSelector((state) => state.cart);

  const handleAddressChange = (e) => {
    setShippingAddress((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setAddressError('');
  };

  // Step 1: Proceed to Address
  const handleProceedToAddress = () => {
    if (!user) {
      onClose();
      navigate('/login?redirect=/');
      return;
    }
    setStep('address');
  };

  // Step 2: Validate Address & Trigger Razorpay
  const handlePayment = async (e) => {
    e?.preventDefault?.();

    if (
      !shippingAddress.name.trim() ||
      !shippingAddress.phone.trim() ||
      !shippingAddress.address.trim() ||
      !shippingAddress.city.trim() ||
      !shippingAddress.postalCode.trim()
    ) {
      setAddressError('Please fill in all delivery address fields.');
      return;
    }

    if (shippingAddress.phone.replace(/\D/g, '').length < 10) {
      setAddressError('Please enter a valid 10-digit phone number.');
      return;
    }

    if (shippingAddress.postalCode.replace(/\D/g, '').length < 6) {
      setAddressError('Please enter a valid 6-digit PIN code.');
      return;
    }

    try {
      setCheckingOut(true);

      // Razorpay SDK dynamically load karo
      const isLoaded = await loadRazorpayScript();
      if (!isLoaded) {
        alert('Razorpay SDK failed to load. Please check your internet connection.');
        setCheckingOut(false);
        return;
      }

      // Backend Express server se Razorpay Order ID generate karwao
      const orderRes = await API.post('/payment/create-order', {
        amount: totalPrice,
      });

      if (!orderRes.data.success) {
        alert('Failed to initiate payment order.');
        setCheckingOut(false);
        return;
      }

      const orderData = orderRes.data.order;

      // Razorpay Official Options
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_TtQ5HqYUNRB4yb',
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'ShopNest',
        description: 'Smart Tech & Lifestyle Gear Checkout',
        order_id: orderData.id,
        theme: {
          color: '#0f172a',
        },
        prefill: {
          name: shippingAddress.name || user.name,
          email: user.email,
          contact: shippingAddress.phone || user.phone || '9999999999',
        },
        handler: async (response) => {
          try {
            // Cryptographic HMAC-SHA256 Signature Verify karo
            const verifyRes = await API.post('/payment/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            if (verifyRes.data.success) {
              // MongoDB me Order document persist karo
              const orderPayload = {
                orderItems: cartItems.map((item) => ({
                  product: item._id,
                  name: item.name,
                  quantity: item.qty,
                  price: item.price,
                  image_url: item.image_url,
                })),
                shippingAddress: {
                  address: shippingAddress.address,
                  city: shippingAddress.city,
                  postalCode: shippingAddress.postalCode,
                  country: shippingAddress.country || 'India',
                  phone: shippingAddress.phone,
                },
                itemsPrice,
                taxPrice,
                shippingPrice,
                totalAmount: totalPrice,
                paymentInfo: {
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                  status: 'paid',
                },
              };

              const savedOrderRes = await API.post('/orders', orderPayload);

              // Agar customer ke profile me phone saved nahi tha, toh local AuthContext & localStorage me bhi sync karo
              const trimmedPhone = shippingAddress?.phone?.trim();
              if (user && !user.phone && trimmedPhone) {
                const updatedUser = { ...user, phone: trimmedPhone };
                setUser(updatedUser);
                localStorage.setItem('userInfo', JSON.stringify(updatedUser));
              }

              // Redux Cart empty karo
              dispatch(clearCart());

              // Success Screen dikhao
              setPaymentSuccessData({
                orderId: savedOrderRes.data.order?._id || 'SN-' + Date.now().toString().slice(-6),
                paymentId: response.razorpay_payment_id,
                amount: totalPrice,
              });
              setStep('cart');
            }
          } catch (err) {
            console.error('Order creation error:', err);
            alert(
              err.response?.data?.message ||
                'Payment verified, but failed to record order. Please contact support.'
            );
          }
        },
      };

      const razorpayInstance = new window.Razorpay(options);
      razorpayInstance.open();
    } catch (err) {
      console.error('Payment checkout error:', err);
      alert(err.response?.data?.message || 'Payment initiation failed. Please try again.');
    } finally {
      setCheckingOut(false);
    }
  };

  const handleCloseModal = () => {
    setPaymentSuccessData(null);
    setStep('cart');
    onClose();
  };

  const handleGoToOrders = () => {
    handleCloseModal();
    navigate('/orders');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden animate-in fade-in duration-200">
      {/* Backdrop */}
      <div
        onClick={handleCloseModal}
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
      />

      {/* Drawer */}
      <div className="fixed inset-y-0 right-0 max-w-full flex pl-4 sm:pl-10">
        <div className="w-screen max-w-md bg-white border-l border-slate-200 shadow-2xl flex flex-col justify-between">
          
          {/* HEADER */}
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
            {step === 'address' && !paymentSuccessData ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setStep('cart')}
                  className="p-1 rounded-lg hover:bg-slate-200/80 text-slate-600 transition-colors"
                  title="Back to Bag"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <MapPin className="w-3.5 h-3.5" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">Delivery Address</h3>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
                  <ShoppingBag className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">
                  Your Bag ({totalQuantity} items)
                </h3>
              </div>
            )}

            <button
              onClick={handleCloseModal}
              className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* PAYMENT SUCCESS SCREEN */}
          {paymentSuccessData ? (
            <div className="flex-1 p-6 flex flex-col items-center justify-center text-center animate-in zoom-in-95 duration-200">
              <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mb-4 shadow-xs">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-600 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/80 mb-2">
                Payment Verified
              </span>
              <h3 className="text-xl font-extrabold text-slate-900">Order Confirmed</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-xs leading-relaxed">
                Thank you for your purchase! Your order has been placed and cryptographically verified.
              </p>

              {/* Receipt Card */}
              <div className="w-full mt-5 p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-left space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Order ID:</span>
                  <span className="font-mono font-semibold text-indigo-600 truncate max-w-[170px]">
                    #{paymentSuccessData.orderId}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Transaction ID:</span>
                  <span className="font-mono font-semibold text-slate-900 truncate max-w-[170px]">
                    {paymentSuccessData.paymentId}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-slate-200 text-sm font-bold">
                  <span className="text-slate-900">Total Paid:</span>
                  <span className="text-emerald-600 font-extrabold">
                    ₹{paymentSuccessData.amount?.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              {/* Instant Live Timeline Tracker */}
              <div className="w-full mt-5 p-3 rounded-2xl bg-slate-50/70 border border-slate-100">
                <OrderTimeline status="Processing" />
              </div>

              <div className="w-full mt-6 space-y-2.5">
                <button
                  onClick={handleGoToOrders}
                  className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-all shadow-xs cursor-pointer"
                >
                  <Package className="w-4 h-4" />
                  <span>Track in My Orders</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  onClick={handleCloseModal}
                  className="w-full py-2.5 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center justify-center transition-all cursor-pointer"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          ) : step === 'address' ? (
            /* STEP 2: IN-DRAWER DELIVERY ADDRESS FORM */
            <div className="flex-1 overflow-y-auto p-5 flex flex-col justify-between">
              <form onSubmit={handlePayment} className="space-y-3.5 text-xs">
                <div className="p-3 bg-indigo-50/70 rounded-xl border border-indigo-100 text-indigo-900">
                  <p className="font-bold text-[11px] mb-0.5">Shipping to your doorstep</p>
                  <p className="text-[10px] text-indigo-700">
                    We deliver across India via fast express courier partners.
                  </p>
                </div>

                {addressError && (
                  <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-medium">
                    {addressError}
                  </div>
                )}

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Full Name</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      name="name"
                      value={shippingAddress.name}
                      onChange={handleAddressChange}
                      placeholder="Saksham Shrivastava"
                      className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl focus:border-indigo-600 focus:outline-hidden text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Contact Phone</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="tel"
                      name="phone"
                      maxLength={10}
                      value={shippingAddress.phone}
                      onChange={handleAddressChange}
                      placeholder="9876543210"
                      className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl focus:border-indigo-600 focus:outline-hidden text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Flat / House No. / Street
                  </label>
                  <input
                    type="text"
                    name="address"
                    value={shippingAddress.address}
                    onChange={handleAddressChange}
                    placeholder="Flat 402, Royal Residency, AB Road"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-indigo-600 focus:outline-hidden text-slate-900"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">City</label>
                    <input
                      type="text"
                      name="city"
                      value={shippingAddress.city}
                      onChange={handleAddressChange}
                      placeholder="Indore"
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-indigo-600 focus:outline-hidden text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">PIN Code</label>
                    <input
                      type="text"
                      name="postalCode"
                      maxLength={6}
                      value={shippingAddress.postalCode}
                      onChange={handleAddressChange}
                      placeholder="452012"
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-indigo-600 focus:outline-hidden text-slate-900"
                    />
                  </div>
                </div>

                {/* Amount Snapshot */}
                <div className="pt-2">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex justify-between items-center text-xs">
                    <span className="text-slate-600">Total Payable Amount:</span>
                    <span className="text-sm font-extrabold text-slate-900">
                      ₹{totalPrice?.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </form>

              {/* FOOTER FOR ADDRESS STEP */}
              <div className="pt-4 border-t border-slate-100 space-y-2.5">
                <button
                  onClick={handlePayment}
                  disabled={checkingOut}
                  className="w-full py-3.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-all shadow-xs cursor-pointer"
                >
                  {checkingOut ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Opening Secure Razorpay...</span>
                    </>
                  ) : (
                    <>
                      <span>Pay ₹{totalPrice?.toLocaleString('en-IN')} with Razorpay</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Instant HMAC-SHA256 Encrypted Payments</span>
                </div>
              </div>
            </div>
          ) : (
            /* STEP 1: CART ITEMS LIST */
            <>
              <div className="flex-1 overflow-y-auto p-5 space-y-3.5">
                {cartItems.length === 0 ? (
                  <div className="text-center py-16">
                    <div className="w-14 h-14 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
                      <ShoppingBag className="w-6 h-6" />
                    </div>
                    <h4 className="text-sm font-bold text-slate-800">Your bag is empty</h4>
                    <p className="text-xs text-slate-500 mt-1 mb-5">
                      Explore curated smart gadgets and add to your bag.
                    </p>
                    <button
                      onClick={onClose}
                      className="px-4 py-2 bg-slate-900 text-white text-xs font-semibold rounded-xl hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      Start Shopping
                    </button>
                  </div>
                ) : (
                  cartItems.map((item) => (
                    <div
                      key={item._id}
                      className="p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/70 flex items-center gap-3.5 hover:bg-white hover:border-slate-300 transition-colors"
                    >
                      <img
                        src={item.image_url}
                        alt={item.name}
                        className="w-16 h-16 object-contain rounded-xl bg-white border border-slate-100 p-1 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-bold text-slate-900 truncate">{item.name}</h4>
                        <span className="text-xs font-semibold text-slate-900 block mt-0.5">
                          ₹{item.price?.toLocaleString('en-IN')}
                        </span>

                        {/* Quantity Selector + Remove */}
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg p-0.5">
                            <button
                              onClick={() =>
                                dispatch(updateQuantity({ id: item._id, qty: item.qty - 1 }))
                              }
                              disabled={item.qty <= 1}
                              className="w-6 h-6 flex items-center justify-center text-slate-600 disabled:opacity-30 hover:bg-slate-100 rounded cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="text-xs font-bold w-4 text-center">{item.qty}</span>
                            <button
                              onClick={() =>
                                dispatch(updateQuantity({ id: item._id, qty: item.qty + 1 }))
                              }
                              disabled={item.qty >= item.stock}
                              className="w-6 h-6 flex items-center justify-center text-slate-600 disabled:opacity-30 hover:bg-slate-100 rounded cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <button
                            onClick={() => dispatch(removeFromCart(item._id))}
                            className="text-slate-400 hover:text-red-500 p-1 transition-colors cursor-pointer"
                            title="Remove item"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* FOOTER & CHECKOUT */}
              {cartItems.length > 0 && (
                <div className="p-5 bg-white border-t border-slate-100 space-y-3">
                  <div className="space-y-1.5 text-xs text-slate-500">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span className="font-semibold text-slate-900">
                        ₹{itemsPrice?.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Shipping</span>
                      <span className="font-semibold text-emerald-600">
                        {shippingPrice === 0 ? 'FREE' : `₹${shippingPrice}`}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>GST (18%)</span>
                      <span className="font-semibold text-slate-900">
                        ₹{taxPrice?.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm font-bold text-slate-900 pt-2 border-t border-slate-100">
                      <span>Total Amount</span>
                      <span className="text-base font-extrabold text-slate-900">
                        ₹{totalPrice?.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={handleProceedToAddress}
                    className="w-full py-3.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-all shadow-xs cursor-pointer"
                  >
                    <span>Proceed to Delivery Address</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Instant HMAC-SHA256 Encrypted Payments</span>
                  </div>
                </div>
              )}
            </>
          )}

        </div>
      </div>
    </div>
  );
};

export default CartDrawer;
