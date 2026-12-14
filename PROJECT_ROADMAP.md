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

### ✅ Day 8: Oracle Cloud VPS Live Deployment (Docker + Nginx Proxy Manager + SSL + CI/CD) *(COMPLETED)*
* [x] **Oracle Cloud Network & SSH Access**:
  - SSH Key-based connection (`ssh -i key.key ubuntu@140.238.167.193`) + VCN Security List ingress setup.
  - Audited running containers & isolated ShopNest on dedicated ports (`3001` frontend, `5001` backend) alongside existing services.
* [x] **Multi-Stage Dockerization (`docker-compose.yml`)**:
  - `backend/Dockerfile` (`node:22-alpine`, production deps only, running Express API on Port `5001`).
  - `frontend/Dockerfile` (`builder` stage running Vite build with `VITE_API_URL=/api` ➔ lightweight `nginx:alpine` stage).
* [x] **Nginx Reverse Proxy & SPA Routing (`frontend/nginx.conf`)**:
  - `/api/` reverse proxied internally over private `shopnest-network` to `http://shopnest-backend:5001` (keeping backend port unexposed externally) + `client_max_body_size 10M` for Cloudinary uploads.
  - `try_files $uri $uri/ /index.html;` for seamless React Router refresh on `/admin`, `/orders`, `/product/:id`.
* [x] **Domain, Free SSL & Google OAuth Live Production**:
  - Connected `shopnest-saksham.duckdns.org` via Nginx Proxy Manager (`web-proxy` network) with Free Let's Encrypt HTTPS (`https://shopnest-saksham.duckdns.org`).
  - Updated `CLIENT_URL` CORS origins and Google Cloud Console Authorized JavaScript Origins.
* [x] **GitHub Actions CI/CD Auto-Deploy (`.github/workflows/deploy.yml`)**:
  - Automated `push` to `main` pipeline connecting over encrypted GitHub Secrets (`VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY`) to pull, rebuild containers, and prune unused images.
* [x] **MCA Viva & Architecture Documentation**:
  - Comprehensive Q&A updated in `VIVA_AND_INTERVIEW_QUESTIONS.md` covering Docker, Nginx Reverse Proxy, SSL, RBAC, Gemini RAG, Redux, and Razorpay HMAC.
