import { useState, useEffect } from 'react';
import {
  TrendingUp,
  Package,
  Boxes,
  AlertTriangle,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import API from '../services/api';
import AdminProductsTable from '../components/AdminProductsTable';
import AdminOrdersTable from '../components/AdminOrdersTable';

export const AdminDashboardPage = () => {
  const [activeTab, setActiveTab] = useState('products'); // 'products' | 'orders'
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    totalProducts: 0,
    lowStockCount: 0,
  });

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      const [productsRes, ordersRes] = await Promise.all([
        API.get('/products?limit=100'),
        API.get('/orders'),
      ]);

      const fetchedProducts = productsRes.data.products || [];
      const fetchedOrders = ordersRes.data.orders || [];

      setProducts(fetchedProducts);
      setOrders(fetchedOrders);

      const totalRevenue = fetchedOrders.reduce((acc, o) => acc + (o.totalAmount || 0), 0);
      const lowStockCount = fetchedProducts.filter((p) => p.stock < 5).length;

      setStats({
        totalRevenue,
        totalOrders: fetchedOrders.length,
        totalProducts: fetchedProducts.length,
        lowStockCount,
      });
    } catch (err) {
      console.error('Failed to load dashboard stats:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  return (
    <div className="min-h-screen bg-[#f8fafc] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* HEADER */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase font-bold tracking-widest text-indigo-600 bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" /> Admin Portal
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1.5">
              ShopNest Control Center
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Live platform metrics, catalog inventory management, and customer order fulfillment.
            </p>
          </div>

          <button
            onClick={fetchDashboardStats}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-200 hover:border-slate-300 rounded-xl text-xs font-semibold text-slate-700 shadow-xs transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Metrics</span>
          </button>
        </div>

        {/* 4 REAL-TIME KPI METRIC CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* 1. Total Revenue */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Revenue</p>
              <h3 className="text-2xl font-extrabold text-slate-900 mt-1">
                ₹{stats.totalRevenue?.toLocaleString('en-IN')}
              </h3>
              <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1 mt-1">
                <TrendingUp className="w-3 h-3" /> Live Paid Sales
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <TrendingUp className="w-6 h-6" />
            </div>
          </div>

          {/* 2. Total Orders */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Orders</p>
              <h3 className="text-2xl font-extrabold text-slate-900 mt-1">
                {stats.totalOrders}
              </h3>
              <span className="text-[10px] text-indigo-600 font-semibold flex items-center gap-1 mt-1">
                <Package className="w-3 h-3" /> Fulfilled & Active
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Package className="w-6 h-6" />
            </div>
          </div>

          {/* 3. Products in Catalog */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Catalog Products</p>
              <h3 className="text-2xl font-extrabold text-slate-900 mt-1">
                {stats.totalProducts}
              </h3>
              <span className="text-[10px] text-slate-500 font-semibold flex items-center gap-1 mt-1">
                <Boxes className="w-3 h-3" /> Active Listings
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center">
              <Boxes className="w-6 h-6" />
            </div>
          </div>

          {/* 4. Low Stock Alert */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Low Stock Alerts</p>
              <h3 className="text-2xl font-extrabold text-slate-900 mt-1">
                {stats.lowStockCount}
              </h3>
              <span className="text-[10px] text-amber-600 font-semibold flex items-center gap-1 mt-1">
                <AlertTriangle className="w-3 h-3" /> Stock &lt; 5 Units
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* TAB NAVIGATION */}
        <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
          <button
            onClick={() => setActiveTab('products')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'products'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Boxes className="w-3.5 h-3.5" />
            <span>Products Inventory ({stats.totalProducts})</span>
          </button>

          <button
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'orders'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>Customer Orders ({stats.totalOrders})</span>
          </button>
        </div>

        {/* TAB CONTENT */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs">
          {activeTab === 'products' ? (
            <AdminProductsTable
              products={products}
              loading={loading}
              onRefresh={fetchDashboardStats}
            />
          ) : (
            <AdminOrdersTable
              orders={orders}
              loading={loading}
              onRefresh={fetchDashboardStats}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
