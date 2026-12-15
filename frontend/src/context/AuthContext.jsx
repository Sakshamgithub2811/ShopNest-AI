import { createContext, useState, useEffect, useCallback } from 'react';
import API from '../services/api';

// 1. Pure Context
export const AuthContext = createContext();

// 2. Pure Provider (User, Token & Saved Devices Wishlist state hold karega)
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('userInfo');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => localStorage.getItem('token') || null);
  const [wishlistIds, setWishlistIds] = useState([]);

  const isAdmin = user?.role === 'admin';

  // Sync latest profile fields (including avatar & phone) on mount/token change
  useEffect(() => {
    if (!token) return;
    let ignore = false;

    const syncSessionProfile = async () => {
      try {
        const { data } = await API.get('/auth/profile');
        if (ignore || !data.success || !data.data) return;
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
      } catch {
        // Ignore profile sync error; api interceptor handles 401
      }
    };

    syncSessionProfile();
    return () => {
      ignore = true;
    };
  }, [token]);

  // Fetch customer's wishlist IDs on login/session load
  useEffect(() => {
    let ignore = false;

    const loadWishlist = async () => {
      if (!user || !token || isAdmin) {
        setWishlistIds([]);
        return;
      }
      try {
        const { data } = await API.get('/auth/wishlist');
        if (!ignore && data.success) {
          setWishlistIds((data.wishlist || []).map((item) => String(item._id || item)));
        }
      } catch {
        if (!ignore) setWishlistIds([]);
      }
    };

    loadWishlist();
    return () => {
      ignore = true;
    };
  }, [user?._id, token, isAdmin]);

  const isWishlisted = useCallback(
    (productId) => wishlistIds.includes(String(productId)),
    [wishlistIds]
  );

  const toggleWishlist = useCallback(
    async (productId) => {
      if (!user || !token || isAdmin) return { requiresAuth: true };
      const targetId = String(productId);
      const wasSaved = wishlistIds.includes(targetId);

      // Optimistic toggle
      setWishlistIds((prev) =>
        wasSaved ? prev.filter((id) => id !== targetId) : [...prev, targetId]
      );

      try {
        const { data } = await API.post(`/auth/wishlist/${targetId}`);
        if (data.success) {
          const syncedIds = (data.wishlist || []).map((item) => String(item._id || item));
          setWishlistIds(syncedIds);
          return { success: true, isSaved: data.isSaved, wishlist: data.wishlist || [] };
        }
      } catch {
        // Revert optimistic toggle on error
        setWishlistIds((prev) =>
          wasSaved ? [...prev, targetId] : prev.filter((id) => id !== targetId)
        );
      }
      return { success: false };
    },
    [user, token, isAdmin, wishlistIds]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        token,
        setToken,
        isAdmin,
        wishlistIds,
        setWishlistIds,
        isWishlisted,
        toggleWishlist,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
