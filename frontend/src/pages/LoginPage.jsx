import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ArrowRight, Loader2, Sparkles, CheckCircle2 } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import API from '../services/api';
import { useAuth } from '../hooks/useAuth';

export const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { setUser, setToken } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();

    if (!cleanEmail || !cleanPassword) {
      setError('Please fill in both email and password.');
      return;
    }

    try {
      setLoading(true);
      const res = await API.post('/auth/login', { email: cleanEmail, password: cleanPassword });

      const responseData = res.data.data || res.data;
      const receivedToken = responseData.token || res.data.token;
      const receivedUser = {
        _id: responseData._id,
        name: responseData.name,
        email: responseData.email,
        role: responseData.role,
        phone: responseData.phone || '',
        avatar: responseData.avatar || '',
      };

      setUser(receivedUser);
      setToken(receivedToken);

      localStorage.setItem('token', receivedToken);
      localStorage.setItem('userInfo', JSON.stringify(receivedUser));

      const redirectParam = new URLSearchParams(window.location.search).get('redirect');
      if (redirectParam) {
        navigate(redirectParam);
      } else if (receivedUser.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      setLoading(true);
      setError('');
      const res = await API.post('/auth/google', {
        credential: credentialResponse.credential,
      });

      const responseData = res.data.data || res.data;
      const receivedToken = responseData.token || res.data.token;
      const receivedUser = {
        _id: responseData._id,
        name: responseData.name,
        email: responseData.email,
        role: responseData.role,
        phone: responseData.phone || '',
        avatar: responseData.avatar || '',
      };

      setUser(receivedUser);
      setToken(receivedToken);

      localStorage.setItem('token', receivedToken);
      localStorage.setItem('userInfo', JSON.stringify(receivedUser));

      if (receivedUser.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Google sign in failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] bg-[#f8fafc] flex items-center justify-center p-4 py-8 selection:bg-slate-900 selection:text-white">
      <div className="w-full max-w-3xl bg-white rounded-2xl border border-slate-200/80 shadow-xl overflow-hidden flex flex-col md:flex-row min-h-[540px]">
        {/* Left ShopNest Slate-900 Panel */}
        <div className="w-full md:w-2/5 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white p-8 md:p-10 flex flex-col justify-between relative overflow-hidden">
          {/* Subtle Ambient Glows */}
          <div className="absolute -top-16 -left-16 w-44 h-44 bg-indigo-500/15 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute -bottom-16 -right-16 w-44 h-44 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10">
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/10 text-indigo-300 text-[11px] font-medium tracking-wide uppercase mb-6">
              <Sparkles className="w-3 h-3 text-indigo-400" />
              <span>ShopNest Account</span>
            </div>

            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-white leading-tight">
              Sign In
            </h2>
            <p className="text-xs md:text-sm text-slate-300 mt-3 leading-relaxed font-normal">
              Access your orders, saved devices, and personalized AI recommendations.
            </p>
          </div>

          {/* Minimalist Tech Vector Illustration */}
          <div className="hidden md:flex flex-col items-center justify-center mt-8 relative z-10">
            <div className="w-28 h-28 rounded-2xl bg-gradient-to-tr from-white/5 to-indigo-500/20 border border-white/10 backdrop-blur-md flex items-center justify-center relative shadow-inner">
              <div className="w-14 h-14 rounded-xl bg-slate-800/90 border border-indigo-500/30 flex items-center justify-center text-white shadow-lg">
                <Sparkles className="w-7 h-7 text-indigo-400" />
              </div>
              <div className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full bg-indigo-600 border-2 border-slate-900 flex items-center justify-center text-white shadow-md">
                <CheckCircle2 className="w-3.5 h-3.5 text-white" />
              </div>
            </div>
            <p className="text-[11px] text-slate-400 mt-4 tracking-widest uppercase font-medium">
              Curated Smart Tech Gear
            </p>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="w-full md:w-3/5 p-8 md:p-10 flex flex-col justify-between bg-white">
          <div>
            {/* Heading for Mobile / Right Header */}
            <div className="mb-6">
              <h3 className="text-lg font-bold text-slate-900">Welcome Back</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Sign in to continue to your ShopNest workspace
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-5 p-3 rounded-xl bg-red-50 border border-red-200/80 text-red-600 text-xs flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email Field */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 transition-all"
                  />
                </div>
              </div>

              {/* Password Field */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-10 pr-10 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Terms of Use */}
              <p className="text-[11px] text-slate-500 leading-normal pt-1">
                By continuing, you agree to ShopNest's{' '}
                <span className="text-indigo-600 font-medium cursor-pointer hover:underline">Terms of Use</span> and{' '}
                <span className="text-indigo-600 font-medium cursor-pointer hover:underline">Privacy Policy</span>.
              </p>

              {/* Primary CTA Button (ShopNest Slate-900) */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 bg-slate-900 hover:bg-slate-800 text-white font-medium text-sm rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Signing In...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* OR Divider */}
            <div className="my-5 flex items-center justify-center gap-3">
              <div className="h-[1px] bg-slate-200 flex-1" />
              <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                Or continue with
              </span>
              <div className="h-[1px] bg-slate-200 flex-1" />
            </div>

            {/* Google Sign-In */}
            <div className="flex justify-center w-full">
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={() => setError('Google sign in was unsuccessful. Please try again.')}
                shape="rectangular"
                theme="outline"
                size="large"
                width="100%"
                text="signin_with"
              />
            </div>
          </div>

          {/* Bottom Switch Link */}
          <div className="mt-6 pt-4 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-500">
              New to ShopNest?{' '}
              <Link
                to="/register"
                className="font-semibold text-indigo-600 hover:text-indigo-700 hover:underline underline-offset-4"
              >
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
