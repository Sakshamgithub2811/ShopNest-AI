# 🛍️ ShopNest — Full-Stack MERN + AI E-Commerce Implementation Blueprint & Master Guide

> **Academic Project Reference**:  
> **Title**: ShopNest - Full-Stack MERN E-Commerce App with Generative AI  
> **Degree**: Master of Computer Applications (MCA) — Session (2025–2027)  
> **Student**: Saksham Shrivastava  
> **Project Coordinator**: Prof. Ummulbanin Amjherawala (IPSA)  
> **Institution**: IPS Academy (Code 0810), Indore | **University**: Rajiv Gandhi Proudyogiki Vishwavidyalaya (RGPV), Bhopal  

---

## 📑 Table of Contents
1. [ER Diagram & Mongoose Schema Mapping](#1-er-diagram--mongoose-schema-mapping)
2. [Complete Mongoose Data Models (Code)](#2-complete-mongoose-data-models-code)
3. [🤖 4 Generative AI Features (Gemini API Integration)](#3--4-generative-ai-features-gemini-api-integration)
4. [🎨 Dual UI Design System (Aceternity UI + shadcn/ui)](#4--dual-ui-design-system-aceternity-ui--shadcnui)
5. [💎 3 Standout Core Features (PDF Invoices, Order Timeline, Admin Analytics)](#5--3-standout-core-features)
6. [REST API Endpoints & Postman Test Blueprint](#6-rest-api-endpoints--postman-test-blueprint)
7. [Razorpay Payment Gateway & HMAC Verification](#7-razorpay-payment-gateway--hmac-verification)
8. [Frontend Architecture (Redux Toolkit & AuthContext)](#8-frontend-architecture-redux-toolkit--authcontext)
9. [Cloudinary & Multer Media Upload Pipeline](#9-cloudinary--multer-media-upload-pipeline)
10. [Automated Database Seeder (`npm run seed`)](#10-automated-database-seeder-npm-run-seed)
11. [8-Step Phased Implementation Roadmap (10–12 Days)](#11-8-step-phased-implementation-roadmap-1012-days)
12. [Monorepo Setup & Local Execution Guide](#12-monorepo-setup--local-execution-guide)
13. [Deployment Architecture (Render & Cloud Services)](#13-deployment-architecture-render--cloud-services)



---

## 📌 1. ER Diagram & Mongoose Schema Mapping

The database design strictly implements the Chen notation ER Diagram and the MCA Project Synopsis:

```
[USER] ──(1:N)──> [ORDER] ──(N:M)──> [PRODUCT] <──(N:M)── [ADMIN]
   │                 │                    ▲
 (1:1)             (1:N)                  │
   ▼                 ▼                    │
 [CART] ───────> [PAYMENT] (Razorpay)     │
   │                                      │
   └────── (writes 1:N) ──────────> [REVIEW]
```

### Relational Mapping to MongoDB Collections:

| Entity (Chen Oval Attributes) | Mongoose Model | Collection Name | Relationships & Key Constraints |
| :--- | :--- | :--- | :--- |
| **USER** (`user_id`, `name`, `email`, `password`, `role`, `phone`, `created_at`) | `User.js` | `users` | Role: `'user' \| 'admin'`. Passwords hashed with `bcryptjs` (salt factor 10). |
| **ADMIN** (`admin_id`, `name`, `email`, `password`, `role`) | Handled via `User.js` | `users` (`role: 'admin'`) | Superuser credentials provisioned via `npm run seed`. |
| **PRODUCT** (`product_id`, `admin_id`, `name`, `description`, `category`, `price`, `stock`, `rating`, `num_reviews`, `image_url`, `public_id`) | `Product.js` | `products` | Cloudinary asset URLs with CDN public ID. Tracks stock and average rating. |
| **CART** (`cart_id`, `user_id`, `items: [{ product_id, quantity, price }]`) | `Cart.js` | `carts` | Linked 1:1 to `User`. Synchronized with client-side Redux Toolkit state. |
| **ORDER** (`order_id`, `user_id`, `shipping_address`, `total_amount`, `status`, `created_at`) | `Order.js` | `orders` | Status: `Processing` ➔ `Shipped` ➔ `Delivered` ➔ `Cancelled`. |
| **ORDER_ITEM** (`order_item_id`, `order_id`, `product_id`, `quantity`, `unit_price`) | Embedded Schema | Embedded in `Order.orderItems` | Captures price at transaction time to preserve historical financial integrity. |
| **PAYMENT** (`payment_id`, `order_id`, `razorpay_id`, `amount`, `status`) | Embedded / Ref | `Order.paymentInfo` | Verified with Razorpay HMAC SHA-256 signature verification. |
| **REVIEW** (`review_id`, `user_id`, `product_id`, `rating`, `comment`, `created_at`) | `Review.js` | `reviews` | Composite unique index on `(user, product)` to prevent duplicate reviews. |

---

## 🗄️ 2. Complete Mongoose Data Models (Code)

### 2.1 User Model (`backend/src/models/User.js`)
```javascript
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6 },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  phone: { type: String, default: '' },
}, { timestamps: true });

// Pre-save password hashing
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Compare password method
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
```

### 2.2 Product Model (`backend/src/models/Product.js`)
```javascript
const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  admin: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  category: { type: String, required: true, index: true },
  price: { type: Number, required: true, min: 0 },
  stock: { type: Number, required: true, min: 0, default: 0 },
  rating: { type: Number, required: true, default: 0 },
  numReviews: { type: Number, required: true, default: 0 },
  image_url: { type: String, required: true },
  public_id: { type: String, default: '' }, // Cloudinary asset ID
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
```

### 2.3 Cart Model (`backend/src/models/Cart.js`)
```javascript
const mongoose = require('mongoose');

const cartSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  items: [
    {
      product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
      quantity: { type: Number, required: true, min: 1, default: 1 },
      price: { type: Number, required: true }
    }
  ]
}, { timestamps: true });

module.exports = mongoose.model('Cart', cartSchema);
```

### 2.4 Order Model (`backend/src/models/Order.js`)
```javascript
const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name: { type: String, required: true },
  quantity: { type: Number, required: true },
  price: { type: Number, required: true },
  image_url: { type: String, required: true }
});

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  orderItems: [orderItemSchema],
  shippingAddress: {
    address: { type: String, required: true },
    city: { type: String, required: true },
    postalCode: { type: String, required: true },
    country: { type: String, required: true },
    phone: { type: String, required: true }
  },
  paymentInfo: {
    razorpay_order_id: { type: String },
    razorpay_payment_id: { type: String },
    razorpay_signature: { type: String },
    status: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' }
  },
  itemsPrice: { type: Number, required: true },
  taxPrice: { type: Number, required: true, default: 0.0 },
  shippingPrice: { type: Number, required: true, default: 0.0 },
  total_amount: { type: Number, required: true },
  status: {
    type: String,
    enum: ['Processing', 'Shipped', 'Delivered', 'Cancelled'],
    default: 'Processing'
  },
  paidAt: { type: Date },
  deliveredAt: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
```

### 2.5 Review Model (`backend/src/models/Review.js`)
```javascript
const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true, trim: true }
}, { timestamps: true });

reviewSchema.index({ user: 1, product: 1 }, { unique: true });

module.exports = mongoose.model('Review', reviewSchema);
```

---

## 🤖 3. 4 Generative AI Features (Gemini API Integration)

ShopNest integrates Google Gemini Generative AI across the application lifecycle:

```
[React Frontend] (Chatbot / AI Search / Review Summarizer / Admin Generator)
       │
       ▼  (POST /api/ai/...)
[Express Backend Controller: aiController.js]
       │
       ├─► Queries MongoDB for Product Catalog / Reviews Context
       │
       ▼  (@google/generative-ai SDK)
[Google Gemini 1.5 Flash API]
       │
       ▼  (Structured JSON / Natural Text Response)
[Express Backend sends formatted response to React]
```

### 3.1 Feature 1: NestAI — Interactive Shopping Assistant (Chatbot)
- **Purpose**: A sleek, floating chat widget on the frontend bottom-right corner.
- **Capabilities**:
  - Understands customer requirements (e.g. *"Suggest best laptop for MCA student under ₹70,000"*, *"Show me comfortable running shoes"*).
  - Fetches matching products from MongoDB and outputs direct clickable product recommendation cards.
  - Answers store FAQs: delivery times, refund policy, and order tracking steps.
- **Endpoint**: `POST /api/ai/chat`
- **Request Body**: `{ message: "Looking for wireless headphones", history: [...] }`

### 3.2 Feature 2: AI Review Summarizer (Pros & Cons)
- **Purpose**: Eliminates the need for customers to read 50+ reviews by generating an instant AI consensus.
- **Capabilities**:
  - Takes all reviews submitted for a product.
  - Generates:
    - Overall customer consensus statement (1–2 sentences).
    - Top 3 **Pros** (Key positive highlights).
    - Top 2 **Cons / Considerations** (Constructive customer feedback).
- **Endpoint**: `POST /api/ai/summarize-reviews/:productId`
- **Frontend Placement**: Distinct *"✨ AI Review Summary"* card above customer reviews on `ProductDetailPage.jsx`.

### 3.3 Feature 3: Admin AI Product Description & SEO Generator
- **Purpose**: Enables administrators to add rich product listings in seconds.
- **Capabilities**:
  - Admin inputs basic info: Product Name, Category, and quick bullet points.
  - Gemini generates:
    - Compelling, professional product description.
    - Bulleted feature list.
    - Recommended SEO tags.
- **Endpoint**: `POST /api/ai/generate-description`
- **Frontend Placement**: *"✨ Auto-generate with AI"* button in the Admin Add/Edit Product modal.

### 3.4 Feature 4: Semantic / Natural Language Smart Search
- **Purpose**: Replaces dumb keyword matching with true intent-based discovery.
- **Capabilities**:
  - Customer types vague or intent-based queries: *"gift for girlfriend who loves minimal jewelry"*, *"gaming gear under 5000"*.
  - AI parses user intent, extracts category constraints, price ceiling, and stylistic keywords, and ranks matching products.
- **Endpoint**: `GET /api/ai/smart-search?query=...`
- **Frontend Placement**: "✨ Smart AI Search" mode toggle right on the main Navbar search bar.

---

## 🎨 4. Dual UI Design System (Aceternity UI + shadcn/ui)

ShopNest implements a tailored two-tier UI strategy using **Tailwind CSS** + **Framer Motion**:

```
                              ┌──────────────────────────────────────────────┐
                              │           Tailwind CSS + Framer Motion       │
                              │           Helper Utility: cn() in utils.js   │
                              └──────────────────────┬───────────────────────┘
                                                     │
                 ┌───────────────────────────────────┴───────────────────────────────────┐
                 ▼                                                                       ▼
    🛍️ User Panel (Customer Facing)                                      🏢 Admin Panel (Back Office)
    ────────────────────────────────                                     ───────────────────────────
    ✨ Built with Aceternity UI                                           🛠️ Built with shadcn/ui
    • 3D Tilt Card Effects for Products                                   • High-density Data Tables with sorting
    • Background Beams / Aurora Hero Banner                               • Clean Metric KPI Cards (Revenue, Orders)
    • Moving Border & Glowing CTA Buttons                                 • Radix-powered Dropdown & Dialog Modals
    • Floating Glassmorphism Navbar & Dock                                • Recharts Analytics Dashboards
    • Smooth Animated AIChatBot Dialog                                    • Form Input & Switch controls with validation
```

### 4.1 User Panel (Customer Facing) — Powered by Aceternity UI
* **Design Objective**: Visual "WOW" factor, futuristic micro-interactions, high engagement, luxury shopping feel.
* **Aceternity UI Components Used**:
  - `3D Card Effect`: Product cards tilt dynamically on hover with 3D depth and shadows.
  - `Background Beams / Grid Background`: Immersive dark-mode luxury hero section on the Home Page.
  - `Hover Border Gradient / Moving Border`: Highlighting "Add to Cart" and "Checkout" actions.
  - `Bento Grid Layout`: Featured Categories & Trending Deals showcase.
  - `Animated Modal`: Smooth spring animations for Login/Register modals and the NestAI Chatbot widget.

### 4.2 Admin Panel (Back Office) — Powered by shadcn/ui
* **Design Objective**: Clean, minimalist, data-dense enterprise efficiency (inspired by Vercel & Linear dashboards).
* **shadcn/ui Components Used**:
  - `DataTable`: Searchable, sortable, paginated tables for managing products and customer orders.
  - `Card`: KPI summary metric cards (Total Revenue, Orders, Low Stock Alerts).
  - `Dialog` & `Sheet`: Slide-over product editing drawer and confirmation dialogs.
  - `Select` & `Badge`: One-click order status transitions (`Processing` ➔ `Shipped` ➔ `Delivered`).
  - `Tabs`: Seamless navigation between Catalog, Orders, and Analytics.

---

## 💎 5. 3 Standout Core Features

Beyond the core CRUD operations, these three features elevate ShopNest into an enterprise-grade commercial platform:


### 5.1 Feature 1: One-Click PDF Tax Invoice Generation
- **Purpose**: Issues a formal GST/Tax Invoice document to customers upon payment.
- **Frontend Trigger**: On `MyOrdersPage` or `OrderSuccessPage`, customer clicks **"📄 Download Invoice (PDF)"**.
- **Implementation**: Uses `jspdf` & `jspdf-autotable`. Automatically generates a formatted document containing:
  - Official ShopNest Header & Logo
  - Invoice Number & Date
  - Customer Shipping & Billing Address
  - Line-item table (Item Name, Quantity, Unit Price, Total)
  - Tax (GST), Shipping fee, Grand Total
  - Payment details (Razorpay Payment ID & Date)

### 5.2 Feature 2: Visual Order Status Progression Timeline
- **Purpose**: Provides visual clarity on order fulfillment between Customer and Store Admin.
- **Order Stages**:
  `[🟡 Processing / Placed] ──► [📦 Packed & Shipped] ──► [🟢 Delivered]`
- **Admin Action**: In the Admin Dashboard Orders view, the Admin changes status with a single dropdown.
- **User View**: In `MyOrdersPage`, the customer sees an animated progress bar with green completed checkmarks matching the current stage.

### 5.3 Feature 3: Admin Visual Sales & Revenue Analytics Charts
- **Purpose**: Equips the store administrator with real-time commercial intelligence.
- **Implementation**: Uses `recharts` to render responsive visual dashboards:
  - **KPI Metric Cards**: Total Revenue (₹), Total Completed Orders, Registered Customers, Low Stock Alerts (< 5 items).
  - **Monthly Sales Bar Chart**: Revenue trend over recent months.
  - **Category Sales Breakdown Pie Chart**: Share of revenue across Electronics, Fashion, Footwear, etc.
- **Backend API**: `GET /api/orders/analytics` (aggregates monthly sales and category distribution).

---

## 🌐 6. REST API Endpoints & Postman Test Blueprint



All endpoints return structured responses: `{ success: true, data: ... }`.

### 🤖 AI Endpoints (`/api/ai`)
| Method | Route | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/ai/chat` | Public | NestAI shopping assistant conversation & recommendations |
| `POST` | `/api/ai/summarize-reviews/:productId` | Public | Summarize product reviews into Pros, Cons, and Verdict |
| `POST` | `/api/ai/generate-description` | Admin | Auto-generate product description and bullet points |
| `GET` | `/api/ai/smart-search` | Public | Natural language semantic search across store catalog |

### 🔑 Authentication Routes (`/api/auth`)
| Method | Route | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register customer account |
| `POST` | `/api/auth/login` | Public | Authenticate user & issue JWT token |
| `GET` | `/api/auth/profile` | Private | Fetch logged-in user profile |
| `PUT` | `/api/auth/profile` | Private | Update user credentials & address |

### 📦 Product Routes (`/api/products`)
| Method | Route | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/products` | Public | Query catalog (search, category filter, pagination) |
| `GET` | `/api/products/:id` | Public | Fetch product details & aggregate ratings |
| `POST` | `/api/products` | Admin | Create product listing (with Multer image upload) |
| `PUT` | `/api/products/:id` | Admin | Edit product price, inventory stock, or description |
| `DELETE` | `/api/products/:id` | Admin | Delete product from store |

### 🛒 Cart Routes (`/api/cart`)
| Method | Route | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/cart` | Private | Fetch user's persistent cart items |
| `POST` | `/api/cart` | Private | Add/update item quantity in cart |
| `DELETE` | `/api/cart/:productId` | Private | Remove single product item |
| `DELETE` | `/api/cart` | Private | Empty entire shopping cart |

### 💳 Payment Routes (`/api/payment`)
| Method | Route | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/payment/create-order` | Private | Initialize Razorpay Order (`amount`, `currency: 'INR'`) |
| `POST` | `/api/payment/verify` | Private | Verify HMAC SHA-256 signature and finalize order |

### 📦 Order Routes (`/api/orders`)
| Method | Route | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/orders` | Private | Create verified order, deduct stock, empty cart |
| `GET` | `/api/orders/myorders` | Private | Get current user's past purchases |
| `GET` | `/api/orders/:id` | Private | Get single order details |
| `GET` | `/api/orders` | Admin | View platform-wide orders for fulfillment |
| `PUT` | `/api/orders/:id/status` | Admin | Advance order status (`Processing` ➔ `Shipped` ➔ `Delivered`) |

### ⭐ Review Routes (`/api/reviews`)
| Method | Route | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/reviews/:productId` | Private | Submit 1–5 star rating and comment |
| `GET` | `/api/reviews/:productId` | Public | Get all reviews for a product |

---

## 💳 7. Razorpay Payment Gateway & HMAC Verification

### Backend Controller (`backend/src/controllers/paymentController.js`)
```javascript
const Razorpay = require('razorpay');
const crypto = require('crypto');

const razorpayInstance = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

// @desc    Create Razorpay Order
// @route   POST /api/payment/create-order
exports.createRazorpayOrder = async (req, res) => {
  try {
    const { amount } = req.body;
    const options = {
      amount: Math.round(amount * 100), // amount in paise
      currency: "INR",
      receipt: `receipt_order_${Date.now()}`
    };

    const order = await razorpayInstance.orders.create(options);
    res.status(200).json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Verify Payment Signature
// @route   POST /api/payment/verify
exports.verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest("hex");

    if (expectedSignature === razorpay_signature) {
      res.status(200).json({ success: true, message: "Payment verified successfully" });
    } else {
      res.status(400).json({ success: false, message: "Invalid payment signature" });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
```

---

## ⚛️ 8. Frontend Architecture (Redux Toolkit & AuthContext)

### 6.1 Redux Toolkit Cart Slice (`frontend/src/redux/slices/cartSlice.js`)
```javascript
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  cartItems: localStorage.getItem('cartItems') 
    ? JSON.parse(localStorage.getItem('cartItems')) 
    : [],
  shippingAddress: localStorage.getItem('shippingAddress') 
    ? JSON.parse(localStorage.getItem('shippingAddress')) 
    : {},
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const item = action.payload;
      const existItem = state.cartItems.find(x => x.product === item.product);

      if (existItem) {
        state.cartItems = state.cartItems.map(x =>
          x.product === existItem.product ? item : x
        );
      } else {
        state.cartItems.push(item);
      }
      localStorage.setItem('cartItems', JSON.stringify(state.cartItems));
    },
    removeFromCart: (state, action) => {
      state.cartItems = state.cartItems.filter(x => x.product !== action.payload);
      localStorage.setItem('cartItems', JSON.stringify(state.cartItems));
    },
    saveShippingAddress: (state, action) => {
      state.shippingAddress = action.payload;
      localStorage.setItem('shippingAddress', JSON.stringify(state.shippingAddress));
    },
    clearCart: (state) => {
      state.cartItems = [];
      localStorage.removeItem('cartItems');
    }
  }
});

export const { addToCart, removeFromCart, saveShippingAddress, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
```

### 6.2 Auth Context (`frontend/src/context/AuthContext.jsx`)
```javascript
import React, { createContext, useState } from 'react';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(
    localStorage.getItem('userInfo') ? JSON.parse(localStorage.getItem('userInfo')) : null
  );

  const login = (userData) => {
    setUser(userData);
    localStorage.setItem('userInfo', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('userInfo');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAdmin: user?.role === 'admin' }}>
      {children}
    </AuthContext.Provider>
  );
};
```

---

## ☁️ 9. Cloudinary & Multer Media Upload Pipeline

### Multer Middleware (`backend/src/middleware/uploadMiddleware.js`)
```javascript
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'shopnest_products',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
    transformation: [{ width: 800, height: 800, crop: 'limit' }]
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

module.exports = upload;
```

---

## 🌱 10. Automated Database Seeder (`npm run seed`)

The database seeder automatically creates the Admin user and provisions curated e-commerce catalog items with high-resolution Unsplash photography across Electronics, Fashion, Footwear, and Accessories.

### Seeder Script (`backend/src/seeder/seeder.js`)
```javascript
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Product = require('../models/Product');
const connectDB = require('../config/db');

dotenv.config();
connectDB();

const importData = async () => {
  try {
    await Product.deleteMany();
    await User.deleteMany();

    // 1. Create Default Admin & Customer
    const adminUser = await User.create({
      name: 'ShopNest Administrator',
      email: 'admin@shopnest.com',
      password: 'admin123', // Will be hashed via pre-save hook
      role: 'admin',
      phone: '+91 9876543210'
    });

    await User.create({
      name: 'Saksham Shrivastava',
      email: 'saksham@example.com',
      password: 'user123',
      role: 'user',
      phone: '+91 9123456789'
    });

    // 2. Curated Products
    const sampleProducts = [
      {
        admin: adminUser._id,
        name: 'Sony WH-1000XM5 Wireless Headphones',
        image_url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80',
        description: 'Industry-leading noise canceling headphones with dual processors and 8 microphones.',
        category: 'Electronics',
        price: 26999,
        stock: 15,
        rating: 4.8,
        numReviews: 12
      },
      {
        admin: adminUser._id,
        name: 'Apple MacBook Air M3 15-inch',
        image_url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&q=80',
        description: 'Strikingly thin design with blazing-fast Apple M3 chip and up to 18 hours of battery life.',
        category: 'Electronics',
        price: 134900,
        stock: 8,
        rating: 4.9,
        numReviews: 24
      },
      {
        admin: adminUser._id,
        name: 'Nike Air Zoom Pegasus 40',
        image_url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80',
        description: 'Responsive cushioning running shoes engineered with Nike React technology.',
        category: 'Footwear',
        price: 10495,
        stock: 25,
        rating: 4.7,
        numReviews: 18
      },
      {
        admin: adminUser._id,
        name: 'Fossil Minimalist Chronograph Watch',
        image_url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80',
        description: 'Sleek stainless steel case with authentic leather strap and quartz movement.',
        category: 'Accessories',
        price: 8995,
        stock: 12,
        rating: 4.6,
        numReviews: 9
      }
    ];

    await Product.insertMany(sampleProducts);
    console.log('✅ ShopNest Database Seeded Successfully!');
    process.exit();
  } catch (error) {
    console.error('❌ Seeder Error:', error);
    process.exit(1);
  }
};

importData();
```

---

## 📋 11. 8-Step Phased Implementation Roadmap (10–12 Days)

Every single step will be reviewed by you before any code is committed:

| Step | Module | Implementation Scope | Verification Check |
| :---: | :--- | :--- | :--- |
| **Step 1** | **Monorepo & Backend Foundation** | Root `package.json`, Backend dependencies, Express app setup, `.env` config, and MongoDB connection (`db.js`). | `node backend/src/server.js` starts on Port 5000 and connects to MongoDB. |
| **Step 2** | **Mongoose Data Models & Seeder** | 5 core models (`User`, `Product`, `Cart`, `Order`, `Review`) + `npm run seed` script. | Run `npm run seed` to verify DB population with Admin & products. |
| **Step 3** | **Auth & Role Authorization** | Registration, Login, JWT token generation, `authMiddleware.js` (`protect`, `admin`), error handlers. | Test login via curl/Postman and receive signed JWT. |
| **Step 4** | **Product Catalog & Reviews API** | Product listing, keyword search, category filter, Admin CRUD, Multer upload, Review submission. | Verify product queries, rating calculation, and review list. |
| **Step 5** | **Cart & Razorpay Order Processing** | Cart persistence endpoints, Razorpay SDK integration, HMAC SHA-256 payment verification, stock reduction. | Verify test Razorpay order generation and signature verification. |
| **Step 6** | **🤖 Generative AI Backend (`/api/ai`)** | Google Gemini API integration: NestAI Chatbot controller, Review Summarizer, Admin Description Generator, Smart Search. | Test `/api/ai/chat` and `/api/ai/summarize-reviews` endpoints. |
| **Step 7** | **Frontend Core Setup (React + Redux + AuthContext)** | React Vite app setup, modern CSS design tokens, Redux store + `cartSlice.js`, `AuthContext.jsx`, Navbar, Footer, Floating `<AIChatBot />` widget. | Frontend runs on port 5173, Redux cart works, NestAI widget opens. |
| **Step 8** | **Frontend Pages, Razorpay Checkout & Admin Dashboard** | HomePage with Smart Search, Product Details with AI Review Summary, Cart, Checkout with Razorpay modal, Admin Dashboard with AI description button. | Full end-to-end purchasing & AI workflow verified from browser. |

---

## 💻 12. Monorepo Setup & Local Execution Guide

### Root `package.json`
```json
{
  "name": "shopnest-monorepo",
  "version": "1.0.0",
  "description": "ShopNest MERN + AI E-Commerce Platform",
  "scripts": {
    "start": "node backend/src/server.js",
    "server": "nodemon backend/src/server.js",
    "client": "npm run dev --prefix frontend",
    "dev": "concurrently \"npm run server\" \"npm run client\"",
    "seed": "node backend/src/seeder/seeder.js",
    "build": "npm install && npm install --prefix frontend && npm run build --prefix frontend"
  },
  "devDependencies": {
    "concurrently": "^8.2.2",
    "nodemon": "^3.1.0"
  }
}
```

### Environment Variables

#### `backend/.env`:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/shopnest
JWT_SECRET=shopnest_jwt_secret_key_2026_super_secure
RAZORPAY_KEY_ID=rzp_test_YourKeyIdHere
RAZORPAY_KEY_SECRET=YourRazorpaySecretKeyHere
GEMINI_API_KEY=your_gemini_api_key_here
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
CLIENT_URL=http://localhost:5173
```

#### `frontend/.env`:
```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_RAZORPAY_KEY_ID=rzp_test_YourKeyIdHere
```

---

## 🚀 13. Deployment Architecture (Render & Cloud Services)

In production (`NODE_ENV=production`):
```javascript
// backend/src/server.js
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../../frontend/dist')));
  app.get('*', (req, res) =>
    res.sendFile(path.resolve(__dirname, '../../frontend', 'dist', 'index.html'))
  );
}
```
