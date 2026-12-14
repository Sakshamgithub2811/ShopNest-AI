import { createSlice } from '@reduxjs/toolkit';

// LocalStorage se saved cart nikalna
const getSavedCartItems = () => {
  try {
    const saved = localStorage.getItem('cartItems');
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

// Price Calculation Helper
const calculateTotals = (state) => {
  // 1. Items subtotal
  state.itemsPrice = state.cartItems.reduce(
    (acc, item) => acc + item.price * (item.qty || 1),
    0
  );

  // 2. Shipping (Free for orders > ₹500, else ₹50. Free if cart empty)
  state.shippingPrice = state.itemsPrice > 500 || state.itemsPrice === 0 ? 0 : 50;

  // 3. 18% GST / Tax
  state.taxPrice = Math.round(state.itemsPrice * 0.18);

  // 4. Grand Total
  state.totalPrice = state.itemsPrice + state.shippingPrice + state.taxPrice;

  // 5. Total items count
  state.totalQuantity = state.cartItems.reduce((acc, item) => acc + (item.qty || 1), 0);

  // 6. LocalStorage mein sync
  try {
    localStorage.setItem('cartItems', JSON.stringify(state.cartItems));
  } catch (err) {
    console.error('Failed to save cart to localStorage', err);
  }
};

const initialCart = getSavedCartItems();

const initialState = {
  cartItems: initialCart,
  itemsPrice: 0,
  shippingPrice: 0,
  taxPrice: 0,
  totalPrice: 0,
  totalQuantity: 0,
};

// Initial state par calculations run karna
calculateTotals(initialState);

export const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const item = action.payload;
      const existItem = state.cartItems.find((x) => x._id === item._id);

      if (existItem) {
        // Agar item pehle se hai, toh quantity update hogi (stock limit ke andar)
        const updatedQty = existItem.qty + (item.qty || 1);
        existItem.qty = Math.min(updatedQty, item.stock || 99);
      } else {
        // Naya item add karna
        state.cartItems.push({
          _id: item._id,
          name: item.name,
          price: item.price,
          image_url: item.image_url,
          category: item.category,
          stock: item.stock || 10,
          qty: item.qty || 1,
        });
      }

      calculateTotals(state);
    },

    removeFromCart: (state, action) => {
      state.cartItems = state.cartItems.filter((x) => x._id !== action.payload);
      calculateTotals(state);
    },

    updateQuantity: (state, action) => {
      const { id, qty } = action.payload;
      const item = state.cartItems.find((x) => x._id === id);
      if (item && qty >= 1 && qty <= (item.stock || 99)) {
        item.qty = qty;
        calculateTotals(state);
      }
    },

    clearCart: (state) => {
      state.cartItems = [];
      calculateTotals(state);
    },
  },
});

export const { addToCart, removeFromCart, updateQuantity, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
