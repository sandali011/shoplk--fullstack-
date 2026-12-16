🌐 Live Demo: https://shoplk-fullstack.vercel.app/

# 🛍️ ShopLK – Full-Stack E-Commerce Web Application

A full-stack e-commerce web application built with **React 19**, **React Router v8**, and **Tailwind CSS v4** on the frontend, and **Node.js**, **Express**, and **PostgreSQL (`pg`)** on the backend.

---

## 🚀 Key Features

### Frontend (`frontend/`)
- **Product Exploration:** Debounced search (`useDeferredValue`), dynamic category filtering, and price sorting.
- **Product Details:** Dynamic `/products/:id` view with ratings, stock status, description, and images.
- **Shopping Cart & Checkout:** Context API + `useReducer` cart state persisted in `localStorage`, connected to real backend order creation.
- **Authentication:** Real JWT-based Login & Registration (`useActionState`), protected `/cart` and `/orders` routes, and automatic session verification.
- **Order History:** View all past orders with status badges and itemized totals at `/orders`.
- **Performance & Resilience:** Lazy-loaded routes with `<Suspense>`, React Portal modals, and `ErrorBoundary`.

### Backend (`backend/`)
- **REST API:** Clean Express 5 architecture with routes, controllers, and centralized error handling.
- **PostgreSQL Database (`pg`):** Relational schema with `users`, `products`, `orders`, and `order_items`.
- **ACID Checkout Transactions:** Uses `BEGIN` / `SELECT ... FOR UPDATE` / `COMMIT` to prevent overselling, validate live stock, calculate totals server-side, and deduct stock atomically.
- **Security:** `bcryptjs` password hashing, JWT authentication middleware, admin role guards, `helmet`, and `cors`.
- **One-Command Seeding:** Includes `db:init` and `db:seed` scripts to initialize tables and import 100 sample products into PostgreSQL.

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, React Router v8, Tailwind CSS v4, Vite |
| **Backend** | Node.js, Express 5, `pg`, `bcryptjs`, `jsonwebtoken`, `helmet`, `cors` |
| **Database** | PostgreSQL (Neon / Supabase / Local PostgreSQL) |
| **Deployment** | Vercel (Frontend + Express Backend) + Neon (Serverless PostgreSQL) |

---

## 📂 Project Architecture

```text
shop-lk/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/client.js            # Fetch wrapper with Bearer token & error parsing
│   │   ├── components/              # Navbar, ProductCard, ProtectedRoute, Modal, ErrorBoundary
│   │   ├── context/                 # AuthContext (JWT), CartContext (useReducer)
│   │   ├── hooks/                   # useFetch, useLocalStorage
│   │   └── pages/                   # Home, ProductDetails, Cart, Orders, Login, Register, NotFound
│   ├── .env.example
│   ├── vercel.json
│   └── package.json
├── backend/
│   ├── src/
│   │   ├── config/db.js             # PostgreSQL Pool setup
│   │   ├── controllers/             # authController, productController, orderController
│   │   ├── db/                      # schema.sql, initDb.js, seed.js
│   │   ├── middleware/              # authMiddleware, errorHandler
│   │   ├── routes/                  # authRoutes, productRoutes, orderRoutes
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── render.yaml                      # Render backend deployment blueprint
└── README.md
```

---

## 🔌 REST API Endpoints

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Server & PostgreSQL health check |
| `POST` | `/api/auth/register` | Public | Register a new user account |
| `POST` | `/api/auth/login` | Public | Login with username or email |
| `GET` | `/api/auth/me` | Bearer JWT | Get current authenticated user |
| `GET` | `/api/products` | Public | List products (`?search=&category=&sort=&limit=&offset=`) |
| `GET` | `/api/products/categories` | Public | List distinct product categories |
| `GET` | `/api/products/:id` | Public | Get single product details |
| `POST` | `/api/products` | Admin JWT | Create a new product |
| `PUT` | `/api/products/:id` | Admin JWT | Update a product |
| `DELETE` | `/api/products/:id` | Admin JWT | Delete a product |
| `POST` | `/api/orders` | Bearer JWT | Place order (ACID stock check & deduction) |
| `GET` | `/api/orders` | Bearer JWT | Get logged-in user's order history |
| `GET` | `/api/orders/:id` | Bearer JWT | Get details for a specific order |

---

## ⚙️ Local Setup

### Prerequisites
- Node.js 20+
- PostgreSQL database (Local PostgreSQL, or a free cloud DB from [Neon](https://neon.tech) / [Supabase](https://supabase.com))

### 1. Setup & Run Backend
```bash
cd backend
npm install
cp .env.example .env
```
Edit `backend/.env` and set your `DATABASE_URL` and `JWT_SECRET`, then initialize and seed the database:
```bash
npm run db:init
npm run db:seed
npm run dev
```
The API will run at `http://localhost:5000`.

### 2. Setup & Run Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
The app will run at `http://localhost:5173`.

---

## 🚀 Deployment Guide (100% Free — Vercel + Neon)

1. **PostgreSQL (Neon):**
   - Create a free PostgreSQL database on [Neon](https://neon.tech) and copy the connection string (`DATABASE_URL`).
   - Run `npm run db:init` and `npm run db:seed` once against that `DATABASE_URL`.

2. **Backend (Vercel):**
   - Import the same GitHub repo on [Vercel](https://vercel.com) as a new project (`shoplk-backend`) with **Root Directory** set to `backend` and **Production Branch** set to `main`.
   - Set env vars: `DATABASE_URL`, `DB_SSL=true`, `JWT_SECRET`, `CLIENT_URL=https://shoplk-fullstack.vercel.app`.

3. **Frontend (Vercel):**
   - In your existing `shoplk-fullstack` Vercel project settings, set **Production Branch** to `main` and **Root Directory** to `frontend`.
   - Add environment variable `VITE_API_URL` pointing to your deployed backend Vercel URL (e.g., `https://shoplk-backend.vercel.app`).
   - Redeploy!

---

## 📄 License
This project is open-source and available under the MIT License.
