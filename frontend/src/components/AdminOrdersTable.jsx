import { useState } from 'react';
import {
  Package,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  Truck,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  MapPin,
  Phone,
  User,
  Loader2,
  CreditCard,
} from 'lucide-react';
import toast from 'react-hot-toast';
import API from '../services/api';

export const AdminOrdersTable = ({ orders = [], loading, onRefresh }) => {
  const [updatingId, setUpdatingId] = useState(null);
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');

  // Status Change Handler
  const handleStatusChange = async (orderId, newStatus) => {
    try {
      setUpdatingId(orderId);
      await API.put(`/orders/${orderId}/status`, { status: newStatus });
      toast.success(`Marked as ${newStatus}`);
      onRefresh();
    } catch (err) {
      console.error('Failed to update order status:', err);
      toast.error(err.response?.data?.message || 'Status update failed');
    } finally {
      setUpdatingId(null);
    }
  };

  const toggleExpand = (orderId) => {
    setExpandedOrderId((prev) => (prev === orderId ? null : orderId));
  };

  // Filter orders by status
  const filteredOrders = orders.filter((o) => {
    if (statusFilter === 'all') return true;
    return o.status === statusFilter;
  });

  const getStatusBadgeStyle = (status) => {
    switch (status) {
      case 'Processing':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Shipped':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'Delivered':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Cancelled':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="space-y-4">
      {/* FILTER BAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 text-xs">
          <span className="font-bold text-slate-400 uppercase tracking-wider text-[10px] mr-1 shrink-0 whitespace-nowrap">
            Filter Status:
          </span>
          {['all', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer shrink-0 whitespace-nowrap ${
                statusFilter === st
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
              }`}
            >
              {st === 'all' ? 'All Orders' : st}
            </button>
          ))}
        </div>

        <span className="text-xs text-slate-400 font-medium">
          Showing {filteredOrders.length} of {orders.length} orders
        </span>
      </div>

      {/* ORDERS MASTER TABLE */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50/80 border-b border-slate-200/80 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
              <th className="py-3 px-4">Order ID & Date</th>
              <th className="py-3 px-4">Customer</th>
              <th className="py-3 px-4">Items</th>
              <th className="py-3 px-4">Total Amount</th>
              <th className="py-3 px-4">Fulfillment Status</th>
              <th className="py-3 px-4 text-right">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan="6" className="py-12 text-center text-slate-400">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-indigo-600" />
                  <span>Loading platform orders...</span>
                </td>
              </tr>
            ) : filteredOrders.length === 0 ? (
              <tr>
                <td colSpan="6" className="py-12 text-center text-slate-400">
                  <Package className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  <p className="font-semibold text-slate-700">No orders match this filter</p>
                </td>
              </tr>
            ) : (
              filteredOrders.map((order) => {
                const formattedDate = new Date(order.createdAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                });
                const isExpanded = expandedOrderId === order._id;
                const isUpdating = updatingId === order._id;

                return (
                  <tr
                    key={order._id}
                    className={`transition-colors ${isExpanded ? 'bg-indigo-50/30' : 'hover:bg-slate-50/60'}`}
                  >
                    {/* Order ID & Date */}
                    <td className="py-3 px-4">
                      <div className="font-mono font-bold text-slate-900">
                        #{order._id?.slice(-8)}
                      </div>
                      <div className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                        <Calendar className="w-3 h-3" />
                        {formattedDate}
                      </div>
                    </td>

                    {/* Customer */}
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900 truncate max-w-[140px]">
                        {order.user?.name || 'Customer'}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate max-w-[140px]">
                        {order.user?.email || 'N/A'}
                      </div>
                    </td>

                    {/* Items Count */}
                    <td className="py-3 px-4 font-semibold text-slate-700">
                      {order.orderItems?.length || 0} items
                    </td>

                    {/* Total Amount & Payment Badge */}
                    <td className="py-3 px-4">
                      <div className="font-extrabold text-slate-900">
                        ₹{order.totalAmount?.toLocaleString('en-IN')}
                      </div>
                      <span className="inline-flex items-center gap-1 text-[10px] text-emerald-600 font-bold mt-0.5">
                        <ShieldCheck className="w-2.5 h-2.5" />
                        Paid (Razorpay)
                      </span>
                    </td>

                    {/* STATUS PROGRESSION DROPDOWN */}
                    <td className="py-3 px-4">
                      <div className="relative inline-flex items-center">
                        {isUpdating ? (
                          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold bg-slate-100 text-slate-600">
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Updating...</span>
                          </div>
                        ) : (
                          <select
                            value={order.status}
                            onChange={(e) => handleStatusChange(order._id, e.target.value)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer focus:outline-hidden ${getStatusBadgeStyle(
                              order.status
                            )}`}
                          >
                            <option value="Processing">Processing & QC</option>
                            <option value="Shipped">Shipped (In Transit)</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        )}
                      </div>
                    </td>

                    {/* EXPAND DETAILS ACTION */}
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => toggleExpand(order._id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 font-semibold text-[11px] transition-colors cursor-pointer"
                      >
                        <span>{isExpanded ? 'Hide' : 'View'}</span>
                        {isExpanded ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* EXPANDED DETAILS CARD */}
      {expandedOrderId && (
        <div className="bg-slate-50 rounded-2xl border border-slate-200/80 p-5 space-y-4 animate-in slide-in-from-top-2 duration-200">
          {(() => {
            const expOrder = orders.find((o) => o._id === expandedOrderId);
            if (!expOrder) return null;

            return (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
                {/* Order Items */}
                <div className="space-y-2">
                  <h5 className="font-bold uppercase tracking-wider text-slate-400 text-[10px]">
                    Purchased Gear ({expOrder.orderItems?.length || 0})
                  </h5>
                  <div className="space-y-2">
                    {expOrder.orderItems?.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-2.5 bg-white rounded-xl border border-slate-200/70"
                      >
                        <div className="flex items-center gap-2.5">
                          <img
                            src={item.image_url}
                            alt={item.name}
                            className="w-9 h-9 object-contain rounded-lg bg-slate-50 border border-slate-100 p-0.5"
                          />
                          <div>
                            <p className="font-bold text-slate-900 truncate max-w-[180px]">
                              {item.name}
                            </p>
                            <span className="text-[10px] text-slate-500">
                              Qty: <strong>{item.quantity}</strong> × ₹
                              {item.price?.toLocaleString('en-IN')}
                            </span>
                          </div>
                        </div>
                        <span className="font-bold text-slate-900">
                          ₹{(item.price * item.quantity)?.toLocaleString('en-IN')}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Delivery Address & Payment */}
                <div className="space-y-3">
                  <div>
                    <h5 className="font-bold uppercase tracking-wider text-slate-400 text-[10px] mb-1.5 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-indigo-600" />
                      Shipping Destination
                    </h5>
                    <div className="p-3 bg-white rounded-xl border border-slate-200/70 space-y-0.5 text-slate-700">
                      <p className="font-bold text-slate-900">
                        {expOrder.shippingAddress?.address}
                      </p>
                      <p>
                        {expOrder.shippingAddress?.city}, {expOrder.shippingAddress?.postalCode}
                      </p>
                      <p className="text-slate-500">
                        {expOrder.shippingAddress?.country || 'India'}
                      </p>
                      <p className="pt-1 flex items-center gap-1 text-slate-600 font-semibold">
                        <Phone className="w-3 h-3 text-slate-400" />
                        {expOrder.shippingAddress?.phone}
                      </p>
                    </div>
                  </div>

                  {expOrder.paymentInfo?.razorpay_payment_id && (
                    <div>
                      <h5 className="font-bold uppercase tracking-wider text-slate-400 text-[10px] mb-1.5 flex items-center gap-1">
                        <CreditCard className="w-3 h-3 text-emerald-600" />
                        Razorpay Cryptographic Receipt
                      </h5>
                      <div className="p-2.5 bg-white rounded-xl border border-slate-200/70 text-[11px] flex justify-between items-center">
                        <span className="text-slate-500">Receipt Ref:</span>
                        <span className="font-mono font-bold text-indigo-600">
                          {expOrder.paymentInfo.razorpay_payment_id}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
};

export default AdminOrdersTable;
