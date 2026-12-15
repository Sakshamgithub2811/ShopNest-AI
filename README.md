# ShopNest Electronics — AI-Powered Full-Stack MERN E-Commerce Platform

**Live Storefront:** [https://shopnest-saksham.duckdns.org](https://shopnest-saksham.duckdns.org)  
**Repository:** [Sakshamgithub2811/ShopNest-AI](https://github.com/Sakshamgithub2811/ShopNest-AI)

ShopNest Electronics is a production-deployed full-stack MERN e-commerce storefront curated for smartphones, laptops, smart TVs, and audio gear — integrated with **Google Gemini 3.5 Flash-Lite**, **Google OAuth 2.0**, **Razorpay** cryptographic payment verification, **Cloudinary** media optimization, **Docker**, and **GitHub Actions CI/CD**.

---

## Key Features

### Storefront & Customer Experience
- **Responsive Dual-Theme UI:** Warm Alabaster Light Mode (`#f5f4ef`) & Aceternity-inspired Neutral Obsidian Dark Mode (`#09090b`) persisted in `localStorage`.
- **Interactive Showcase:** Auto-sliding hero banner carousel (touch swipe + 2-finger trackpad gesture support), continuous auto-scrolling `TrendingStrip`, `RecentlyViewedSection`, `TopRatedSection`, and incremental `Show More Products` catalog pagination.
- **Category & Subcategory Filtering:** Filter electronics across `All Electronics`, `Laptop`, `Mobile`, `TV`, and `Audio`, with sorting (`Latest Arrivals`, `Price: Low to High`, `Price: High to Low`, `Top Rated`).
- **Authentication & Profile Management:** JWT Email/Password auth + Google OAuth 2.0 Sign-In, editable profile details (`name`, `email`, `phone`, password update), and Cloudinary profile avatar upload (`/api/upload/avatar`) with automatic `no-referrer` avatar rendering.
- **Redux Cart & Razorpay Checkout:** Persistent cart drawer, delivery address validation (with automatic checkout phone sync to user profile), Razorpay checkout integration, and HMAC-SHA256 server-side payment signature verification.
- **Orders, GST Invoices & Delivered-Only Reviews:** Live order progression timeline (`Confirmed -> Processing -> Shipped -> Delivered`), printable/downloadable GST tax invoice, Wishlist (`Saved Devices`), and verified buyer reviews unlocked only after order status is `Delivered`.

### Generative AI Capabilities (`Google Gemini 3.5 Flash-Lite`)
- **NestAI Shopping Assistant (`POST /api/ai/chat`):** Slide-over conversational assistant grounded in live MongoDB catalog inventory and store policies.
- **AI Smart Search (`GET /api/ai/smart-search`):** Natural-language query parsing (extracts keywords, subcategory intent, and price constraints like `"laptop under 70000"`).
- **AI Review Summarizer (`POST /api/ai/summarize-reviews/:productId`):** Instant unbiased review summary with Pros and Cons highlights.
- **Dynamic Product Specs (`POST /api/ai/product-specs/:productId`):** On-demand technical specifications generation cached in MongoDB.
- **Admin Description Generator (`POST /api/ai/generate-description`):** One-click structured product copywriting inside the Admin modal.

### Admin Control Center (`/admin`)
- Protected role-based admin dashboard (`adminOnly` / `customerOnly` backend guards + `AdminRoute` frontend guard).
- Live metrics: Total Revenue, Total Orders, Active Catalog Listings, and Low Stock Alerts (`stock < 5`).
- Full product CRUD with Cloudinary image uploads (`POST /api/upload`), AI description generation, and order fulfillment status management (`Processing -> Shipped -> Delivered -> Cancelled`).

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 8, Tailwind CSS v3, Redux Toolkit (`react-redux`), React Router v7, Axios, Lucide React, Framer Motion, `@react-oauth/google` |
| **Backend** | Node.js 22 (ESM), Express 5, Mongoose 9, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `google-auth-library`, Multer |
| **Database & Media** | MongoDB Atlas, Cloudinary CDN (`cloudinary` v2) |
| **AI & Payments** | `@google/generative-ai` (`gemini-3.5-flash-lite`), Razorpay Node SDK + Checkout JS |
| **DevOps & Quality** | Docker, Docker Compose, Nginx, GitHub Actions (`appleboy/ssh-action`), `oxlint` |

---

## Project Structure

```text
Ecomm/
├── .github/workflows/
│   └── deploy.yml                  # GitHub Actions SSH auto-deploy on push to main
├── backend/
│   ├── Dockerfile                  # Node 22 Alpine production container (port 5001)
│   ├── package.json
│   └── src/
│       ├── config/                 # db.js, cloudinary.js
│       ├── controllers/            # auth, product, cart, order, payment, ai controllers
│       ├── middleware/             # authMiddleware (protect/admin/customerOnly), uploadMiddleware, errorMiddleware
│       ├── models/                 # User, Product, Cart, Order, Review
│       ├── routes/                 # auth, products, cart, orders, payment, ai, upload
│       ├── seeder/seeder.js        # Demo DB seeder (dev/fresh DB only)
│       ├── utils/                  # generateToken.js, subcategoryHelper.js
│       └── server.js               # Express entry point
├── frontend/
│   ├── Dockerfile                  # Multi-stage Node 22 build + Nginx Alpine runtime
│   ├── nginx.conf                  # SPA routing fallback + /api reverse proxy to shopnest-backend:5001
│   ├── public/                     # logo-mark.png, favicon.png, hero banners
│   ├── vite.config.js              # Dev server (:5173) + /api proxy to localhost:5000
│   └── src/
│       ├── components/             # Navbar, HeroBanner, TrendingStrip, ProductCard, CartDrawer, AiChatDrawer, Admin tables, Footer, UserAvatar
│       ├── context/                # AuthContext, ThemeContext
│       ├── hooks/                  # useAuth
│       ├── pages/                  # HomePage, ProductDetailPage, LoginPage, RegisterPage, ProfilePage, MyOrdersPage, WishlistPage, AdminDashboardPage
│       ├── redux/                  # store.js, cartSlice.js
│       ├── services/               # api.js (Axios instance + JWT interceptor)
│       └── utils/                  # categories.js, gstInvoice.js, recentlyViewed.js
├── docker-compose.yml              # Multi-container orchestration (backend :5001, frontend :3001)
└── package.json                    # Root dev scripts (concurrently + nodemon)
```

---

## Prerequisites

Install the following before setting up locally:

1. **Node.js v20+ or v22+** and **npm**
2. **Git**
3. Accounts / API keys for:
   - **MongoDB Atlas** (connection string)
   - **Google Cloud Console** (OAuth 2.0 Web Client ID & Secret)
   - **Google AI Studio** (`GEMINI_API_KEY`)
   - **Razorpay Dashboard** (`RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET` — Test mode works locally)
   - **Cloudinary** (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`)
4. *(Optional, for containerized setup)* **Docker Desktop** / Docker Engine + Docker Compose

---

## Local Development Setup (From Scratch)

### 1. Clone the Repository
```bash
git clone https://github.com/Sakshamgithub2811/ShopNest-AI.git
cd ShopNest-AI
```

### 2. Install Dependencies
Install root tooling (`concurrently`, `nodemon`), backend packages, and frontend packages:
```bash
npm install
npm install --prefix backend
npm install --prefix frontend
```

### 3. Configure Environment Variables

#### A. Backend (`backend/.env`)
Create a file at `backend/.env`:
```env
PORT=5000
NODE_ENV=development

# MongoDB Atlas Connection String
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/shopnest?retryWrites=true&w=majority

# Auth & Session
JWT_SECRET=your_super_secret_jwt_key_here

# Frontend Allowed Origin(s) (comma-separated for multiple domains)
CLIENT_URL=http://localhost:5173

# Google OAuth 2.0
GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_google_client_secret

# Google Gemini AI
GEMINI_API_KEY=your_gemini_api_key

# Razorpay Payment Gateway
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxx
RAZORPAY_KEY_SECRET=your_razorpay_key_secret

# Cloudinary Media Storage
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

> **Note:** `backend/src/server.js` automatically resolves `backend/.env`, whether started from the repository root or `backend/`. Keep `http://localhost:5173` allowed in Google Cloud Console's **Authorized JavaScript origins** for Google OAuth to work locally.

#### B. Frontend (`frontend/.env`)
Create a file at `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
VITE_GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
VITE_RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxx
```

### 4. *(Optional)* Seed Sample Data on a Fresh Database
> **Warning:** The seeder clears all existing `Order`, `Cart`, `Review`, `Product`, and `User` collections before inserting sample records. **Never run this against a live database you want to preserve.**

Run from inside `backend/` so `dotenv.config()` picks up `backend/.env`:
```bash
cd backend
node src/seeder/seeder.js
cd ..
```
Default seeded credentials created by `seeder.js`:
- **Admin:** `admin@shopnest.com` / `admin123`
- **Customer:** `saksham@example.com` / `user123`

### 5. Start Local Development Servers
Run both backend (`http://localhost:5000`) and frontend (`http://localhost:5173`) concurrently from the repository root:
```bash
npm run dev
```

Or run them in separate terminals:
```bash
# Terminal 1 — Express API (with nodemon)
npm run server

# Terminal 2 — Vite React App
npm run client
```

Open [http://localhost:5173](http://localhost:5173) in your browser and verify backend health at [http://localhost:5000/api/health](http://localhost:5000/api/health).

---

## Available Scripts

| Location | Command | Description |
| :--- | :--- | :--- |
| Root | `npm run dev` | Runs backend (`nodemon`) and frontend (`vite`) concurrently |
| Root | `npm run server` | Starts Express server with `nodemon` |
| Root | `npm run client` | Starts Vite dev server on port `5173` |
| Root | `npm start` | Starts Express server in production mode (`node backend/src/server.js`) |
| Root | `npm run build` | Installs root + frontend deps and builds Vite production bundle |
| Frontend | `npm run lint --prefix frontend` | Runs `oxlint` across `frontend/src` |
| Frontend | `npm run build --prefix frontend` | Builds static assets into `frontend/dist` |

---

## API Overview

| Module | Base Path | Key Endpoints |
| :--- | :--- | :--- |
| **Health** | `/api/health` | `GET /` (API status & timestamp) |
| **Auth & Profile** | `/api/auth` | `POST /register`, `POST /login`, `POST /google`, `GET/PUT /profile`, `GET /wishlist`, `POST /wishlist/:productId` |
| **Products & Reviews** | `/api/products` | `GET /`, `GET /top`, `GET /:id`, `POST /` (Admin), `PUT /:id` (Admin), `DELETE /:id` (Admin), `POST /:id/reviews` (Delivered buyers) |
| **Cart** | `/api/cart` | `GET /`, `POST /`, `DELETE /:productId` |
| **Orders** | `/api/orders` | `POST /`, `GET /myorders`, `GET /:id`, `GET /` (Admin), `PUT /:id/status` (Admin) |
| **Payments** | `/api/payment` | `POST /create-order`, `POST /verify` |
| **Gemini AI** | `/api/ai` | `POST /chat`, `GET /smart-search`, `POST /summarize-reviews/:productId`, `POST /product-specs/:productId`, `POST /generate-description` (Admin) |
| **Uploads** | `/api/upload` | `POST /` (Product image, Admin), `POST /avatar` (User avatar, Auth) |

---

## Docker & Production Deployment

### Running Locally or on a VPS with Docker Compose
`docker-compose.yml` runs the backend on internal port `5001` and the Nginx-served React frontend on host port `3001`, proxying `/api/` requests from Nginx (`frontend/nginx.conf`) directly to `http://shopnest-backend:5001`.

1. Make sure `backend/.env` and `frontend/.env` exist (`frontend/.env` needs `VITE_GOOGLE_CLIENT_ID` and `VITE_RAZORPAY_KEY_ID`, while `VITE_API_URL` defaults to `/api` inside Docker).
2. Create the external `web-proxy` Docker network (required once by `docker-compose.yml`):
   ```bash
   docker network create web-proxy
   ```
3. Build and start containers:
   ```bash
   docker compose --env-file ./frontend/.env up -d --build
   ```
4. Access the app at `http://localhost:3001` (or put a TLS reverse proxy such as Caddy/Nginx in front on `web-proxy`).

### GitHub Actions Auto-Deploy
Pushing to `main` triggers [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), which connects over SSH and rebuilds the containers automatically. Configure these **Repository Secrets** in GitHub (`Settings -> Secrets and variables -> Actions`):
- `VPS_HOST` — Server IP or hostname
- `VPS_USER` — SSH username (e.g., `ubuntu`)
- `VPS_SSH_KEY` — Private SSH key matching the server's `authorized_keys`

---

## Quality Checks Before Pushing

```bash
npm run lint --prefix frontend
npm run build --prefix frontend
```
