import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  Calendar,
  Save,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Package,
  ChevronRight,
  ArrowRight,
  Camera,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { UserAvatar } from '../components/UserAvatar';
import API from '../services/api';

export const ProfilePage = () => {
  const { user, isAdmin, setUser, setToken } = useAuth();
  const navigate = useNavigate();

  const [loadingProfile, setLoadingProfile] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [memberSince, setMemberSince] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    avatar: '',
    password: '',
    confirmPassword: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login?redirect=/profile');
      return;
    }

    const fetchProfile = async () => {
      try {
        setLoadingProfile(true);
        setError('');
        const { data } = await API.get('/auth/profile');
        if (data.success && data.data) {
          const profile = data.data;
          const syncedUser = {
            _id: profile._id,
            name: profile.name,
            email: profile.email,
            role: profile.role,
            phone: profile.phone || '',
            avatar: profile.avatar || '',
          };
          setUser((prev) => {
            if (
              prev &&
              prev._id === syncedUser._id &&
              prev.name === syncedUser.name &&
              prev.email === syncedUser.email &&
              prev.role === syncedUser.role &&
              (prev.phone || '') === syncedUser.phone &&
              (prev.avatar || '') === syncedUser.avatar
            ) {
              return prev;
            }
            localStorage.setItem('userInfo', JSON.stringify(syncedUser));
            return syncedUser;
          });
          setFormData((prev) => ({
            ...prev,
            name: profile.name || '',
            email: profile.email || '',
            phone: profile.phone || '',
            avatar: profile.avatar || '',
          }));
          if (profile.createdAt) {
            setMemberSince(
              new Date(profile.createdAt).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })
            );
          }
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch profile details.');
      } finally {
        setLoadingProfile(false);
      }
    };

    fetchProfile();
  }, [user?._id, navigate]);

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (PNG, JPG, WEBP).');
      return;
    }

    const uploadData = new FormData();
    uploadData.append('image', file);

    try {
      setUploadingAvatar(true);
      setError('');
      setSuccess('');

      const { data: uploadRes } = await API.post('/upload/avatar', uploadData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (uploadRes.success && uploadRes.url) {
        const { data: profileRes } = await API.put('/auth/profile', {
          avatar: uploadRes.url,
        });

        if (profileRes.success && profileRes.data) {
          const updated = profileRes.data;
          const updatedUser = {
            _id: updated._id,
            name: updated.name,
            email: updated.email,
            role: updated.role,
            phone: updated.phone || '',
            avatar: updated.avatar || uploadRes.url,
          };
          setUser(updatedUser);
          localStorage.setItem('userInfo', JSON.stringify(updatedUser));
          if (updated.token) {
            setToken(updated.token);
            localStorage.setItem('token', updated.token);
          }
          setFormData((prev) => ({ ...prev, avatar: updatedUser.avatar }));
          setSuccess('Profile photo updated successfully!');
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload profile photo.');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const cleanName = formData.name.trim();
    const cleanEmail = formData.email.trim().toLowerCase();
    const cleanPhone = formData.phone.trim();

    if (!cleanName || !cleanEmail) {
      setError('Name and Email Address are required.');
      return;
    }

    if (formData.password) {
      if (formData.password.length < 6) {
        setError('New password must be at least 6 characters long.');
        return;
      }
      if (formData.password !== formData.confirmPassword) {
        setError('New password and confirm password do not match.');
        return;
      }
    }

    try {
      setSaving(true);
      const payload = {
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        avatar: formData.avatar,
      };
      if (formData.password) {
        payload.password = formData.password;
      }

      const { data } = await API.put('/auth/profile', payload);

      if (data.success && data.data) {
        const updated = data.data;
        const updatedUser = {
          _id: updated._id,
          name: updated.name,
          email: updated.email,
          role: updated.role,
          phone: updated.phone || '',
          avatar: updated.avatar || '',
        };

        setUser(updatedUser);
        localStorage.setItem('userInfo', JSON.stringify(updatedUser));

        if (updated.token) {
          setToken(updated.token);
          localStorage.setItem('token', updated.token);
        }

        setFormData((prev) => ({
          ...prev,
          name: updated.name,
          email: updated.email,
          phone: updated.phone || '',
          password: '',
          confirmPassword: '',
        }));
        setSuccess(data.message || 'Profile updated successfully!');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  const avatarInitial = (formData.name || user.name || 'U')[0].toUpperCase();

  return (
    <div className="min-h-[calc(100vh-64px)] bg-[#f8fafc] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        {/* Breadcrumb & Title */}
        <div className="mb-8">
          <nav className="flex items-center gap-2 text-xs text-slate-500 mb-3">
            <Link to="/" className="hover:text-slate-900 transition-colors">
              Store
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-slate-900 font-semibold">My Profile</span>
          </nav>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Account &amp; Profile Settings
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Manage your personal details, contact number, and account password.
          </p>
        </div>

        {loadingProfile ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-pulse">
            <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200/80 p-6 h-72" />
            <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200/80 p-6 h-96" />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Identity Summary Card */}
            <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-5">
              <div className="flex flex-col items-center text-center">
                <div className="relative mb-3">
                  <div className="w-20 h-20 rounded-xl bg-slate-900 text-white flex items-center justify-center text-2xl font-black shadow-xs overflow-hidden border border-slate-200/80">
                    <UserAvatar
                      src={formData.avatar}
                      alt={formData.name || user.name}
                      fallback={avatarInitial}
                    />
                  </div>
                </div>

                <label className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200/80 text-[11px] font-semibold text-slate-700 cursor-pointer transition-colors mb-3">
                  {uploadingAvatar ? (
                    <>
                      <Loader2 className="w-3 h-3 animate-spin" />
                      <span>Uploading...</span>
                    </>
                  ) : (
                    <>
                      <Camera className="w-3.5 h-3.5" />
                      <span>{formData.avatar ? 'Change Photo' : 'Upload Photo'}</span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    disabled={uploadingAvatar}
                    className="hidden"
                  />
                </label>

                <h2 className="text-base font-bold text-slate-900">{formData.name || user.name}</h2>
                <p className="text-xs text-slate-500 mt-0.5 break-all">
                  {formData.email || user.email}
                </p>

                <div className="mt-3">
                  {isAdmin ? (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-200">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Store Admin
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Verified Customer
                    </span>
                  )}
                </div>
              </div>

              <div className="pt-5 border-t border-slate-100 space-y-3 text-xs">
                <div className="flex items-center justify-between text-slate-600">
                  <span className="flex items-center gap-1.5 text-slate-400">
                    <Phone className="w-3.5 h-3.5" />
                    Phone
                  </span>
                  <span className="font-semibold text-slate-800">
                    {formData.phone || 'Not added'}
                  </span>
                </div>
                {memberSince && (
                  <div className="flex items-center justify-between text-slate-600">
                    <span className="flex items-center gap-1.5 text-slate-400">
                      <Calendar className="w-3.5 h-3.5" />
                      Member Since
                    </span>
                    <span className="font-semibold text-slate-800">{memberSince}</span>
                  </div>
                )}
              </div>

              <div className="pt-2">
                {isAdmin ? (
                  <Link
                    to="/admin"
                    className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-all shadow-xs"
                  >
                    <ShieldCheck className="w-4 h-4 text-indigo-400" />
                    <span>Open Admin Control Center</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                ) : (
                  <Link
                    to="/orders"
                    className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-all shadow-xs"
                  >
                    <Package className="w-4 h-4 text-indigo-400" />
                    <span>View My Orders</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            </div>

            {/* Right Edit Profile Form */}
            <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs">
              <div className="pb-4 mb-6 border-b border-slate-100">
                <h3 className="text-base font-bold text-slate-900">Edit Personal Information</h3>
              </div>

              {error && (
                <div className="mb-5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2 font-medium">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>{error}</span>
                </div>
              )}

              {success && (
                <div className="mb-5 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center gap-2 font-medium">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                  <span>{success}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Name */}
                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type="text"
                        name="name"
                        required
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Saksham Shrivastava"
                        className="w-full pl-10 pr-3 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-slate-900 transition-all"
                      />
                    </div>
                  </div>

                  {/* Phone */}
                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                      Phone Number
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="+91 9876543210"
                        className="w-full pl-10 pr-3 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-slate-900 transition-all"
                      />
                    </div>
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="email"
                      name="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="name@example.com"
                      className="w-full pl-10 pr-3 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-slate-900 transition-all"
                    />
                  </div>
                </div>

                {/* Optional Password Update */}
                <div className="pt-4 border-t border-slate-100">
                  <h4 className="text-xs font-bold text-slate-900 mb-1">
                    Update Password <span className="text-slate-400 font-normal">(Optional)</span>
                  </h4>
                  <p className="text-[11px] text-slate-500 mb-4">
                    Leave blank if you do not want to change your current password.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                        New Password
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          name="password"
                          value={formData.password}
                          onChange={handleChange}
                          placeholder="Min 6 characters"
                          className="w-full pl-10 pr-10 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-slate-900 transition-all"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                        Confirm Password
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                        <input
                          type={showConfirmPassword ? 'text' : 'password'}
                          name="confirmPassword"
                          value={formData.confirmPassword}
                          onChange={handleChange}
                          placeholder="Repeat new password"
                          className="w-full pl-10 pr-10 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-slate-900 transition-all"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                        >
                          {showConfirmPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-4 flex justify-end border-t border-slate-100">
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-semibold text-xs flex items-center gap-2 transition-all shadow-xs cursor-pointer"
                  >
                    {saving ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Saving Changes...</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        <span>Save Profile Changes</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
