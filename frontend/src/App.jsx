import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Provider } from 'react-redux';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { MessageSquare } from 'lucide-react';
import { store } from './redux/store';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProductDetailPage from './pages/ProductDetailPage';
import MyOrdersPage from './pages/MyOrdersPage';
import ProfilePage from './pages/ProfilePage';
import WishlistPage from './pages/WishlistPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AdminRoute from './components/AdminRoute';
import AiChatDrawer from './components/AiChatDrawer';
import CartDrawer from './components/CartDrawer';
import Footer from './components/Footer';

function App() {
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);

  return (
    <Provider store={store}>
      <ThemeProvider>
        <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
          <AuthProvider>
          <Router>
            <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col font-sans selection:bg-slate-900 selection:text-white relative">
              <Navbar
                onOpenAiChat={() => setIsAiOpen(true)}
                onOpenCart={() => setIsCartOpen(true)}
              />
              <main className="flex-1">
                <Routes>
                  <Route path="/" element={<HomePage onOpenCart={() => setIsCartOpen(true)} />} />
                  <Route path="/product/:id" element={<ProductDetailPage onOpenCart={() => setIsCartOpen(true)} />} />
                  <Route path="/orders" element={<MyOrdersPage onOpenCart={() => setIsCartOpen(true)} />} />
                  <Route path="/wishlist" element={<WishlistPage onOpenCart={() => setIsCartOpen(true)} />} />
                  <Route path="/profile" element={<ProfilePage />} />
                  <Route
                    path="/admin"
                    element={
                      <AdminRoute>
                        <AdminDashboardPage />
                      </AdminRoute>
                    }
                  />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                </Routes>
              </main>

              {/* Global Descriptive Storefront Footer */}
              <Footer onOpenAiChat={() => setIsAiOpen(true)} />

              {/* Floating Shopping Assistant Button */}
              <button
                onClick={() => setIsAiOpen(true)}
                className="fixed bottom-5 right-5 z-40 flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs shadow-lg border border-slate-700/80 transition-colors cursor-pointer"
                title="Open Shopping Assistant"
              >
                <MessageSquare className="w-4 h-4 text-slate-300" />
                <span>Shopping Help</span>
              </button>

              {/* Global Slide-Over AI Chat Drawer */}
              <AiChatDrawer isOpen={isAiOpen} onClose={() => setIsAiOpen(false)} />

              {/* Global Slide-Over Redux Cart Drawer */}
              <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
            </div>
          </Router>
          </AuthProvider>
        </GoogleOAuthProvider>
      </ThemeProvider>
    </Provider>
  );
}

export default App;
