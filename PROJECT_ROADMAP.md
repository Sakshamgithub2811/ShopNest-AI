# 🗺️ ShopNest — Full-Stack D2C E-Commerce Roadmap

**Project**: ShopNest — Curated Smart Tech & Lifestyle Gear  
**Target Architecture**: Full-Stack MERN + Generative AI (Gemini 2.5 Flash) + Razorpay + Cloudinary + Google OAuth 2.0  
**Candidate**: Saksham Shrivastava (IPSA / RGPV MCA Final Year Project)  
**Schedule**: Daily 1-Hour Focus Sprints

---

## 🏛️ Project Core Rules & Standards (Golden Rules)
1. **Component-Driven Reusability (Atomic Design)**:
   - UI ko zyada se zyada chhote, reusable micro-components mein divide karna hai (e.g. `ProductCard`, `RatingBadge`, `InputField`, `LogoutButton`, `Navbar`).
   - Koi bhi monolithic badi file nahi banegi.
2. **Strict User Review First**:
   - Har step ka code pehle explain aur review hoga, user ke approval ke baad hi file create/edit hogi.
3. **Niche D2C Identity (Anti-Clone Philosophy)**:
   - Generic crowded marketplace (Flipkart/Amazon clone) ke bajaye **Modern Minimalist D2C Tech Store (Apple / Nothing Tech style)** banayenge, taaki Viva examiner feature comparison karne ke bajaye clean architecture aur AI integration ko appreciate kare.

---

## 📅 8-Day Action Roadmap

### ✅ Day 1: Frontend Foundation & Core Auth Flow *(COMPLETED)*
* [x] **Central API Service**: `frontend/src/services/api.js` with Axios Bearer token interceptor.
* [x] **Pure Context Store**: `frontend/src/context/AuthContext.jsx` (User, Token, Role).
* [x] **Auth Custom Hook**: `frontend/src/hooks/useAuth.js` with decoupled `logout()` helper.
* [x] **Standalone Logout Button**: `frontend/src/components/LogoutButton.jsx`.
* [x] **Modern D2C Login Page**: `frontend/src/pages/LoginPage.jsx` (Eye/EyeOff toggle, direct API, no demo buttons).
* [x] **Modern D2C Register Page**: `frontend/src/pages/RegisterPage.jsx` (Full validations, auto-login).
* [x] **Route Wiring**: `frontend/src/App.jsx`.

---

### ✅ Day 2: Modern D2C Storefront & Reusable Components *(COMPLETED)*
* [x] **RatingBadge Component**: `frontend/src/components/RatingBadge.jsx` (Clean rating pill).
* [x] **Aceternity UI 3D Engine**: `frontend/src/components/ui/3d-card.jsx` (`CardContainer`, `CardBody`, `CardItem`).
* [x] **Aceternity ProductCard Component**: `frontend/src/components/ProductCard.jsx` (3D image tilt & depth).
* [x] **Minimalist D2C Navbar**: `frontend/src/components/Navbar.jsx` (Cart badge, dynamic auth/logout).
* [x] **Hero Showcase Banner**: `frontend/src/components/HeroBanner.jsx` (Aceternity ambient glow & tech pills).
* [x] **Live Storefront Page**: `frontend/src/pages/HomePage.jsx` (Connecting live MongoDB Atlas catalog + category filtering).

---

### ✅ Day 3: Google OAuth 2.0 (100% Free SSO) & Product Details View *(COMPLETED)*
* [x] **Google Cloud Console Setup**: Free OAuth 2.0 Client ID & Secret configured in `backend/.env` & `frontend/.env`.
* [x] **Backend Google Auth Route**: `POST /api/auth/google` with `google-auth-library` ID token verification and automatic user registration in MongoDB.
* [x] **Frontend One-Tap Google Login**: `@react-oauth/google` integration on Login & Register pages with ShopNest customized 2-column split layout.
* [x] **Product Specs Micro-Component**: `frontend/src/components/ProductSpecs.jsx` (Atomic technical specs table).
* [x] **Product Details Page**: `frontend/src/pages/ProductDetailPage.jsx` (High-resolution image view, live stock indicator, dynamic pricing, quantity selector, and instant "Buy Now" flow).
* [x] **ProductCard & Routing**: `frontend/src/components/ProductCard.jsx` linked to `/product/:id` and route wired in `frontend/src/App.jsx`.

---

### ✅ Day 4: Gemini Flash AI Shopping Assistant & Review Consensus *(COMPLETED)*
* [x] **Backend AI Engine & Model Calibration**: `gemini-3.5-flash-lite` configured in `backend/src/controllers/aiController.js` with live MongoDB Atlas catalog context injection (RAG-Lite).
* [x] **NestAI Floating Assistant**: `frontend/src/components/AiChatDrawer.jsx` (Apple/Nothing minimalist slide-over drawer, typing animations, quick suggestion chips, and clear conversation).
* [x] **Global Integration**: Clickable "Gemini AI" button in `Navbar.jsx` + Floating "Ask NestAI" launcher in `App.jsx`.
* [x] **AI Review Summarizer**: `frontend/src/pages/ProductDetailPage.jsx` updated with 1-click Gemini review consensus displaying instant Key Highlights (Pros) & Considerations (Cons).

---

### ✅ Day 5: Redux Toolkit Cart Management & Razorpay Payment Gateway *(COMPLETED)*
* [x] **Redux Toolkit Architecture**: `@reduxjs/toolkit` and `react-redux` configured (`store.js` & `cartSlice.js`).
* [x] **Cart Actions & Local Persistence**: `addToCart`, `removeFromCart`, `updateQuantity`, `clearCart` with bidirectional `localStorage` sync.
* [x] **Slide-Over Cart Drawer**: `frontend/src/components/CartDrawer.jsx` with real-time Subtotal, Free Shipping threshold (> ₹500), 18% GST, and Grand Total.
* [x] **Global Store Integration**: `Navbar.jsx` dynamic cart counter badge with `useSelector`, and 1-click cart opening from both Storefront and Product Details page.
* [x] **Razorpay Checkout Integration**: Dynamic SDK loading via Promisification, order creation (`POST /api/payment/create-order`), official modal popup in ShopNest theme.
* [x] **Cryptographic Verification**: Server-side HMAC-SHA256 signature verification (`POST /api/payment/verify`), cart auto-reset, and Order Confirmation modal with receipt.

---

### ✅ Day 6: Orders Management & User Profile *(COMPLETED)*
* [x] **Checkout Flow**: Shipping address modal (`ShippingAddressModal.jsx`), phone/pincode validation, and order creation (`POST /api/orders`) with inventory decrement.
* [x] **Order Success & Tracking**: Order tracking timeline component (`OrderTimeline.jsx`) with dynamic state machine (Confirmed ➔ Processing ➔ Shipped ➔ Delivered) embedded in checkout confirmation.
* [x] **My Orders Page**: Customer order history (`MyOrdersPage.jsx` at `/orders`) fetching `GET /api/orders/myorders`, item previews, shipping details, and Razorpay payment receipt references.
* [x] **Navigation & Route Wiring**: Direct "Orders" button in `Navbar.jsx` with `<Package />` icon and protected routing in `App.jsx`.

---

### ✅ Day 7: Admin Panel (Shadcn & Minimalist D2C) *(COMPLETED)*
* [x] **Role-Based Protected Route**: Route guard (`AdminRoute.jsx`) restricting `/admin` to `user.role === 'admin'` with 403 Forbidden screen for non-admins.
* [x] **Product Management (CRUD)**: `AdminProductsTable.jsx` displaying catalog inventory, low stock warnings (< 5 units), search filtering, and deletion.
* [x] **Cloudinary Direct File Upload**: `AddProductModal.jsx` with direct file drag-and-drop streaming via Multer to Cloudinary CDN (`POST /api/upload`) returning optimized WebP URLs.
* [x] **Order Status Management**: `AdminOrdersTable.jsx` with instant status progression toggle (`Processing ➔ Shipped ➔ Delivered ➔ Cancelled`) dynamically syncing with customer live tracking timelines.

---

### ⏳ Day 8: Oracle Cloud VPS Hands-On Live Deployment (Step-by-Step Learning) & Final Viva Defense
* [ ] **Oracle Cloud Network & Firewall Rules**:
  - Oracle Cloud Dashboard: Ingress Rules open karna (Port 80 HTTP, Port 443 HTTPS, Port 22 SSH).
  - Ubuntu `iptables` / `ufw` firewall configure karna.
* [ ] **Linux Server Setup (Command-by-Command Learning)**:
  - SSH connection (`ssh -i key.key ubuntu@<IP>`).
  - Node.js LTS, Git, aur Nginx install karna (har Linux command ka purpose samajh kar).
* [ ] **Backend Production Daemon (PM2)**:
  - PM2 process manager setup karna taaki terminal band hone par bhi backend crash na ho aur auto-restart ho sake.
* [ ] **Frontend Build & Nginx Reverse Proxy**:
  - `npm run build` se production `dist` bundle banana.
  - Nginx configuration: `/api` requests ko Node.js (port 5000) par bhejna aur `/` requests par React frontend serve karna.
* [ ] **Free SSL Certificate (Certbot / Let's Encrypt)**:
  - Production `https://` secure green padlock setup karna.
* [ ] **MCA Viva Mock Defense**:
  - Review of `VIVA_AND_INTERVIEW_QUESTIONS.md` (Docker, VPS, PM2, Nginx, MERN, AI questions).
