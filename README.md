# 🐾 The Barking Lounge — Full-Stack Pet Store

A complete pet supplies e-commerce site built with **React (Vite) + Express + MongoDB**.

## Features

**Shoppers**
- Home page with shop-by-pet (Dog, Cat, Bird, Fish, Small Pet) and bestsellers
- Shop page with search, pet/category/price filters, sorting and pagination (all kept in the URL)
- Product page with stock status, quantity picker, reviews & ratings, related products
- Cart saved in the browser, free-delivery threshold (₹999), GST-inclusive pricing in ₹
- Sign up / log in with JWT, wishlist
- Checkout with Indian address + PIN code validation, COD / UPI / Card (UPI & Card are demo-only)
- Order history, order detail with a progress tracker, cancel before shipping

**Admin** (`/admin`)
- Dashboard: revenue, orders, products, customers, low-stock alerts
- Add / edit / delete products (paste any image URL, or leave blank for a themed placeholder)
- Update order status (Placed → Processing → Shipped → Delivered / Cancelled); stock is restored on cancel

**Backend safety:** prices are recalculated on the server, stock is decremented atomically, passwords hashed with bcrypt, admin routes protected.

## Project structure

```
The Barking Lounge/
├── client/            React + Vite frontend
│   └── src/
│       ├── components/  Navbar, ProductCard, ProductImage, Stars, Toast…
│       ├── context/     AuthContext (login, wishlist), CartContext
│       └── pages/       Home, Shop, ProductDetail, Cart, Checkout, Orders, Admin…
└── server/            Express API
    └── src/
        ├── models/      User, Product, Order
        ├── routes/      auth, products, orders
        ├── middleware/  JWT protect / admin
        └── seed.js      25 sample products + admin user
```

## Run it locally

You need **Node 18+** and a MongoDB database — either local MongoDB or a free **MongoDB Atlas** cluster.

```bash
cd The Barking Lounge
npm run install-all

cp server/.env.example server/.env   # then edit MONGO_URI and JWT_SECRET
npm run seed                          # loads products + admin account
npm run dev                           # API on :5000, site on http://localhost:5173
```

Admin login after seeding: **admin@The Barking Lounge.com / admin123** (change it in `server/.env` before seeding).

## Deploy free on Render (one service)

1. Push the `The Barking Lounge` folder to GitHub.
2. Create a free cluster on MongoDB Atlas → Network Access → allow `0.0.0.0/0` → copy the connection string.
3. On Render: **New → Web Service** → pick the repo.
   - Build command: `npm run build`
   - Start command: `npm start`
   - Environment variables: `MONGO_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`
4. After the first deploy, open the Render **Shell** and run `npm run seed --prefix server` once.

Express serves the built React app, so the whole store runs on a single URL.

## API reference

| Method | Route | Access |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | Public |
| GET | `/api/auth/me`, `/api/auth/wishlist` | User |
| POST | `/api/auth/wishlist/:productId` (toggle) | User |
| GET | `/api/products?q=&petType=&category=&minPrice=&maxPrice=&sort=&page=` | Public |
| GET | `/api/products/meta`, `/api/products/:idOrSlug` | Public |
| POST | `/api/products/:id/reviews` | User |
| POST / PUT / DELETE | `/api/products`, `/api/products/:id` | Admin |
| POST | `/api/orders` | User |
| GET | `/api/orders/mine`, `/api/orders/:id` | User |
| PUT | `/api/orders/:id/cancel` | User |
| GET | `/api/orders`, `/api/orders/admin/stats` | Admin |
| PUT | `/api/orders/:id/status` | Admin |

## Next steps you could add
- Real payments with Razorpay (create order on server, verify signature)
- Image uploads with Cloudinary
- Order confirmation emails (Nodemailer / Resend)
