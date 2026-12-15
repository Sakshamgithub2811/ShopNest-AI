const STORAGE_KEY = 'shopnest_recent_devices';
const MAX_RECENT = 8;

export const getRecentlyViewed = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const addRecentlyViewed = (product) => {
  if (!product?._id) return;
  try {
    const existing = getRecentlyViewed().filter((p) => p._id !== product._id);
    const snapshot = {
      _id: product._id,
      name: product.name,
      description: product.description,
      price: product.price,
      image_url: product.image_url,
      category: product.category,
      subcategory: product.subcategory,
      rating: product.rating || 0,
      numReviews: product.numReviews || 0,
      stock: product.stock ?? 0,
    };
    const updated = [snapshot, ...existing].slice(0, MAX_RECENT);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors
  }
};

export const clearRecentlyViewed = () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
};
