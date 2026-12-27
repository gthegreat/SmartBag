# Smart E-Bag — Module 1: Foundation & Architecture

> **Teammate setup: [`SETUP_FOR_TEAMMATE.md`](SETUP_FOR_TEAMMATE.md).** **New here? Read [`PROBLEM_STATEMENT.md`](PROBLEM_STATEMENT.md) first** - the idea, what is done, and the work plan.

## What this module contains
The base skeleton for both the backend and frontend, wired end-to-end but
with no business logic yet — just the plumbing that every future module
(Auth, RFID, Cart, Wallet, Checkout, Dashboards) will build on top of.

## Folder structure

```
smart-ebag/
├── backend/
│   ├── src/
│   │   ├── config/         # DB connection, future third-party configs
│   │   ├── controllers/    # (empty - added per module)
│   │   ├── middleware/     # errorHandler, later: auth, rateLimiters
│   │   ├── models/         # (empty - added per module)
│   │   ├── routes/         # (empty - added per module)
│   │   ├── services/       # (empty - business logic per module)
│   │   ├── sockets/        # Socket.io server + room logic
│   │   ├── utils/          # logger, ApiError, ApiResponse, asyncHandler
│   │   ├── app.js          # Express app: middleware + route mounting
│   │   └── server.js       # entrypoint: connects DB, starts HTTP+socket server
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── common/       # shared UI (buttons, cards, modals)
    │   │   ├── customer/     # customer-facing components
    │   │   ├── admin/        # admin dashboard components
    │   │   └── employee/     # employee console components
    │   ├── pages/           # route-level views
    │   ├── layouts/         # shell layouts per role
    │   ├── hooks/            # reusable hooks (useAuth, useCart, useSocket...)
    │   ├── context/          # React context providers
    │   ├── services/         # apiClient.js, socketClient.js
    │   └── utils/
    ├── vite.config.js
    ├── tailwind.config.js
    └── package.json
```

## Design decisions

**Why this layered backend structure (routes → controllers → services → models)?**
Keeps each layer swappable. Controllers only handle req/res; services hold
business logic (so it's reusable from, say, the geofencing exit trigger AND
a manual employee override); models are pure Mongoose schemas. This is what
lets us build "module by module" without later modules stepping on earlier ones.

**Why `ApiError` / `ApiResponse` / `asyncHandler`?**
Every controller in every future module will follow the same pattern:
```js
export const getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');
  res.status(200).json(new ApiResponse(200, product));
});
```
No repeated try/catch, no inconsistent response shapes across 14+ collections' worth of APIs.

**Why Socket.io rooms scoped to `session:<sessionId>`?**
A store has many concurrent shopping sessions. Broadcasting every RFID event
to every connected client would leak one customer's cart to another's screen.
Rooms keep live updates private to the session (and to employees who've
opted into monitoring it — added in the RFID module).

**Why rate limiting at the app level in Module 1?**
Security is listed as a first-class requirement, and it's much easier to
verify it's active for every route from day one than to retrofit it after
20+ endpoints exist.

## How to run

Backend:
```bash
cd backend
cp .env.example .env   # fill in MONGO_URI at minimum
npm install
npm run dev             # nodemon, http://localhost:5000
```

Frontend:
```bash
cd frontend
npm install
npm run dev             # http://localhost:5173
```

Health check: `GET http://localhost:5000/api/health` → `{ success: true, message: "Smart E-Bag API is running" }`

## Testing this module
- Start MongoDB Atlas (or local `mongod`), set `MONGO_URI`, run `npm run dev` — you should see
  `MongoDB connected: ...` and `Smart E-Bag API listening on port 5000` in the logs.
- Hit `/api/health` — confirms Express + middleware chain works.
- Open two browser tabs to the frontend once Socket.io is exercised in Module 4 (RFID) — for now,
  `connectSocket()` is wired but unused until there's an event to emit.

## Database collections (planned, not yet created)
`Users`, `Products`, `RFIDTags`, `ShoppingSessions`, `Cart`, `Orders`, `Invoices`,
`Wallets`, `Transactions`, `Notifications`, `Inventory`, `Coupons`, `Offers`.
These get added incrementally starting with `Users` in Module 2 (Auth).

---

## Module 2: Authentication (Completed)

### What was added

**Backend (8 new files):**
- `models/User.model.js` — Mongoose schema with bcrypt hashing, OTP generation/verification, role enum, phone/email validation
- `services/auth.service.js` — Pure business logic: register, login, Google OAuth, JWT issuing, refresh token rotation, OTP verification
- `controllers/auth.controller.js` — Thin request/response layer delegating to auth service
- `routes/auth.routes.js` — 8 endpoints with strict auth rate limiter (10 req/15 min)
- `middleware/auth.middleware.js` — `protect` (JWT guard), `authorize(...roles)` (role gate), `optionalAuth` (guest-friendly)
- `middleware/validate.middleware.js` — Lightweight request body validation factory
- `utils/emailSender.js` — Nodemailer wrapper with dev mock mode + OTP HTML template

**Frontend (11 new files):**
- `services/authService.js` — API call functions for all auth endpoints
- `context/AuthContext.jsx` — Auth state management (user, tokens, session persistence via cookies)
- `pages/LoginPage.jsx` — Email/password + Google sign-in, animated card layout
- `pages/RegisterPage.jsx` — Registration with password strength indicator
- `pages/VerifyEmailPage.jsx` — 6-digit OTP input with auto-focus + resend countdown
- `pages/HomePage.jsx` — Welcome dashboard placeholder
- `pages/NotFoundPage.jsx` — 404 page
- `layouts/AuthLayout.jsx` — Centered layout for auth pages
- `layouts/MainLayout.jsx` — Navbar + content layout for authenticated pages
- `components/common/LoadingSpinner.jsx` — Reusable animated spinner
- `components/common/ProtectedRoute.jsx` — Route guard with role-based access

**Modified files:**
- `app.js` — Auth routes imported and mounted at `/api/auth`
- `main.jsx`, `App.jsx`, `index.html`, `index.css` — Frontend entry point wired up

### API Endpoints

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/api/auth/register` | Public | Create account + send OTP email |
| POST | `/api/auth/login` | Public | Email/password login |
| POST | `/api/auth/google` | Public | Google OAuth sign-in |
| POST | `/api/auth/verify-email` | Private | Verify email with OTP |
| POST | `/api/auth/resend-otp` | Private | Resend verification OTP |
| POST | `/api/auth/refresh-token` | Public | Rotate refresh token |
| POST | `/api/auth/logout` | Private | Clear session |
| GET | `/api/auth/me` | Private | Get current user profile |

---

## Module 3: Product Catalog & Inventory (Completed)

### What was added

**Backend (4 new files):**
- `models/Product.model.js` — Mongoose schema for products, including price, stock tracking, images, categories, and RFID tags support.
- `services/product.service.js` — Business logic for CRUD, filtering (price, category), searching, and pagination.
- `controllers/product.controller.js` — Request/response handlers for product operations.
- `routes/product.routes.js` — Public routes for fetching products, and role-based (admin/employee) protected routes for creation, updates, and deletion.

**Frontend (3 new files):**
- `services/productService.js` — API client for product endpoints.
- `components/customer/ProductCard.jsx` — Beautiful, reusable product card component displaying image, name, brand, price, and add-to-cart button.
- `pages/ProductsPage.jsx` — Customer-facing catalog page with search bar, category filters, and smooth loading states.

**Modified files:**
- `app.js` — Mounted the `/api/products` route.
- `App.jsx` — Added the `/products` frontend route.

### API Endpoints

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/api/products` | Public | Get all products (with search/filter/pagination) |
| GET | `/api/products/:id` | Public | Get a single product by ID |
| POST | `/api/products` | Admin/Employee | Create a new product |
| PUT | `/api/products/:id` | Admin/Employee | Update a product |
| DELETE | `/api/products/:id` | Admin | Delete a product |

---

## Module 4: RFID & Smart Bag Integration (Completed)

### What was added

**Backend (4 new/updated files):**
- `models/ShoppingSession.model.js` — Mongoose schema tracking active bag sessions, scanned items, and total amount.
- `services/rfid.service.js` — Business logic processing RFID hardware scans, tag-to-product mapping, item addition/removal, and Socket.io room broadcasting (`session:<bagId>`).
- `controllers/rfid.controller.js` — Hardware endpoint handler for tag scanning & customer session initialization.
- `routes/rfid.routes.js` — Mounted at `/api/rfid`.

**Frontend (2 new/updated files):**
- `pages/SmartBagPage.jsx` — Real-time live cart UI (`/bag`) listening to Socket.io `cart_update` events.
- `layouts/MainLayout.jsx` — Updated header navbar to include direct links for Home, Products Catalog, and Smart Bag.

### API Endpoints

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/api/rfid/scan` | Public (IoT HW) | Process RFID tag scan (adds/removes product live) |
| POST | `/api/rfid/start-session` | Private | Link user account to a physical bag ID |

---

## Module 5: Digital Wallet & Payments (Completed)

### What was added

**Backend (4 new files):**
- `models/Wallet.model.js` — User digital wallet schema ($500 starting bonus for quick testing).
- `models/Transaction.model.js` — Ledger tracking deposits, autonomous checkout purchases, and refunds.
- `services/wallet.service.js` — Business logic for balance retrieval, top-ups, and auto-deductions.
- `controllers/wallet.controller.js` & `routes/wallet.routes.js` — Mounted at `/api/wallet`.

**Frontend (2 new files):**
- `services/walletService.js` — API client for wallet top-ups & ledger.
- `pages/WalletPage.jsx` — Wallet dashboard UI (`/wallet`) with balance card, quick deposit buttons, and transaction history.

### API Endpoints

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/api/wallet` | Private | Fetch or initialize user digital wallet |
| POST | `/api/wallet/topup` | Private | Top up wallet balance |
| GET | `/api/wallet/transactions` | Private | Fetch user transaction ledger |

---

## Module 6: Autonomous Checkout, Orders & Invoices (Completed)

### What was added

**Backend (5 new files):**
- `models/Order.model.js` — Schema recording completed smart bag orders and items.
- `models/Invoice.model.js` — Tax invoice schema with itemized receipt details.
- `services/checkout.service.js` — Autonomous checkout logic: calculates totals (5% tax), auto-charges Digital Wallet, deducts inventory stock, marks session completed, and emits `checkout_success` over Socket.io.
- `controllers/checkout.controller.js` & `routes/checkout.routes.js` — Mounted at `/api/checkout`.

**Frontend (3 new/updated files):**
- `services/checkoutService.js` — API client for checkout and orders.
- `pages/SmartBagPage.jsx` — Integrated "Proceed to Autonomous Checkout" with instant receipt popup modal.
- `pages/OrdersPage.jsx` — Customer order history and tax invoice viewer (`/orders`).

### API Endpoints

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/api/checkout/process` | Private | Complete autonomous wallet checkout for linked bag |
| GET | `/api/checkout/orders` | Private | List all past user orders |
| GET | `/api/checkout/orders/:id` | Private | Get detailed order & invoice breakdown |

---

## Module 7: Admin Store Console & Live Monitoring (Completed)

### What was added

**Backend (3 new files):**
- `services/admin.service.js` — Store analytics (revenue, order counts, active bag sessions, catalog count) & active session monitoring.
- `controllers/admin.controller.js` & `routes/admin.routes.js` — Mounted at `/api/admin` (role-gated for Admin & Employee roles).

**Frontend (2 new files):**
- `services/adminService.js` — API client for admin analytics & live sessions.
- `pages/AdminDashboardPage.jsx` — Manager console (`/admin`) displaying store revenue metrics and real-time smart bag monitoring table.

---

## Module 8: Session-based QR Login & Device Authentication (Completed)

Each clip-on bag shows a dynamic, one-time QR code. A logged-in phone that scans it is
instantly bound to that bag (account "mirrored" onto the bag) - no typing bag IDs.

### What was added

**Backend:**
- `models/Device.model.js` - a physical bag (`deviceId`, hashed secret, status, lastSeenAt).
- `models/PairingToken.model.js` - one-time QR token, valid 2 min, auto-deleted by a TTL index.
- `middleware/deviceAuth.middleware.js` - authenticates hardware via `x-device-id` / `x-device-secret` headers (hashed, constant-time compare).
- `services/device.service.js`, `controllers/device.controller.js`, `routes/device.routes.js` - mounted at `/api/devices`; also `expireIdleSessions` (sessions idle 30 min are abandoned, run every 5 min from `server.js`).
- `scripts/createDevice.js` - registers a bag and prints its secret once.
- `sockets/index.js` - new `pair:join` room so the device learns instantly when it is scanned.
- `/api/rfid/scan` is now device-authenticated (bag taken from the headers, not the body). New `/api/rfid/simulate-scan` lets a logged-in customer simulate a scan on their own bag.
- Scans return `totals` (`subtotal`, `tax`, `grandTotal`, `balance`) and broadcast them in `cart_update`. An item the wallet cannot cover (incl. 5% tax) is rejected with HTTP 402 and a `balance_low` event.

**Frontend:**
- `pages/PairPage.jsx` (`/pair?t=...`) - landing page the phone opens after scanning; protected, so a logged-out phone logs in first and is returned here (`LoginPage.jsx` now honours the redirect).
- `pages/DeviceSimulatorPage.jsx` (`/device-sim`) - software stand-in for the OLED: dynamic QR with countdown/auto-refresh, live total + balance after pairing, and "Scan" buttons that call the real device API.
- `vite.config.js` - dev server listens on the LAN and proxies `/socket.io` (websocket) so phones on the same Wi-Fi work.

### API Endpoints

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/api/devices` | Admin | Register a bag, returns secret once |
| POST | `/api/devices/pairing` | Device | Get a fresh QR payload (`force:true` = physical reset) |
| GET | `/api/devices/pairing/:token` | Device | Poll whether the QR was scanned |
| POST | `/api/devices/pair` | Customer | Phone claims the scanned QR, starts the session |
| POST | `/api/rfid/scan` | Device | Tag scan; returns totals + balance |
| POST | `/api/rfid/simulate-scan` | Customer | Demo scan on own active bag |

### Config
`PUBLIC_APP_URL` in `backend/.env` is the base URL embedded in the QR (must be reachable from the phone, e.g. `http://<laptop-ip>:5173`).

### How to test
1. `cd backend && node src/scripts/createDevice.js BAG-101` (once) and note the secret.
2. Open `/device-sim`, enter the secret, click **Show login QR**.
3. Log in as a customer on a phone/another tab, scan the QR (or open the link under the simulator).
4. The phone opens the live cart and the simulator shows the total + balance; use **Scan Headphones/Bottle/Watch** to see both update live.

### In-app QR scanner (added after the first QR flow)
- `pages/ScanBagPage.jsx` (`/scan`, nav link **Scan Bag**, and a button on the Smart Bag page when no bag is linked): opens the phone camera (`html5-qrcode`), reads the bag's dynamic QR, claims the token via `POST /api/devices/pair` and opens the live cart. Also has a "paste the bag link" fallback.
- Phone browsers only allow camera access on HTTPS, so the Vite dev server now runs HTTPS with a self-signed certificate (`@vitejs/plugin-basic-ssl`). The phone shows a one-time certificate warning: tap *Advanced -> Proceed*. `PUBLIC_APP_URL` is therefore `https://<laptop-ip>:5173`.
- The phone's built-in camera app also works: scanning opens `/pair?t=...` directly.
- Requires an existing logged-in session (OTP login is OTP-only; delivery credentials still need to be configured).

### Temporary dev login (REMOVE once OTP delivery works)
Because OTP delivery (SMS/SMTP) is not configured yet, a development-only quick login exists so the QR flow can be tested on a phone:
- Backend: `POST /api/auth/dev-login { phone }` (customer accounts only). It returns 404 unless `DEV_LOGIN=true` in `backend/.env` and `NODE_ENV` is not `production`. Defaults to `false` in `.env.example`.
- Frontend: a dashed "Dev quick login (no OTP) - testing only" button on the Customer tab, rendered only by the Vite dev server (`import.meta.env.DEV`), never in a production build.
- To remove: delete `devLoginByPhone` (auth.service), `devLogin` (controller/route/authService.js/AuthContext), the button in `LoginPage.jsx`, and `DEV_LOGIN` from `.env`.

### Also changed in the OTP login
Dynamic OTP only: `crypto.randomInt` codes, hashed, 10 min expiry, max 5 wrong tries, 30 s resend cooldown, no universal `123456`, OTP never returned in API responses. Phone OTP goes via SMS (2Factor / Fast2SMS / Twilio) and/or email (Gmail SMTP); delivery failure returns an error. Needs `SMTP_USER`/`SMTP_PASS` and/or `TWOFACTOR_API_KEY` in `.env`.

### Scan-first phone experience (Oct 4, 2026)
- **Login lands on Scan**: customers go straight to `/scan` after login (or back to the bag link they scanned). A logged-in phone never re-enters an OTP - scanning the bag QR is enough.
- **Home** has a big "Scan your Smart E-Bag" button; **phones get a bottom tab bar** (Home / My Bag / **Scan** / Wallet / Orders) because the top nav links are hidden below `md`.
- **Bug fixed**: after a successful scan `/bag` used to show the blank "Connect your Smart Bag" form because nothing loaded the active session. New `GET /api/rfid/active-session` (customer) returns the live session with products plus `totals` (subtotal, tax, grandTotal, wallet balance); `SmartBagPage` loads it on mount and now shows the **wallet balance**, kept live via `cart_update`.

### Demo OTP mode (Oct 4, 2026) - TEMPORARY
- Set `DEMO_OTP=123456` in `backend/.env` (already set for now). While set (and `NODE_ENV` is not `production`), "Send OTP" delivers nothing and **every** customer / admin / inventory login accepts that code; the login page pre-fills it. Wrong codes are still rejected.
- **For the real-time demo**: delete the `DEMO_OTP` line and configure delivery (`TWOFACTOR_API_KEY` for SMS and/or `SMTP_USER`/`SMTP_PASS`) - the dynamic OTP code path is unchanged underneath. Also remove the dev-login button when done.
- Covers all email OTPs: admin/inventory login, **Verify Email Now** (previously this endpoint accepted any code - it now checks the code) and resend.
- Payment gateway (Razorpay) integration is deferred; wallet top-up is still simulated.

### Two logins only: Customer and Shop Owner (Oct 4, 2026)
- **Login page** now has two tabs: **Customer** (mobile OTP) and **Shop Owner (Inventory)** (email OTP). The separate Inventory/Admin tabs are gone.
- **Bug fixed**: the Inventory tab sent role `inventory`, which is not a valid role, so email login failed with "Validation failed". Email login now always creates/uses an `admin` (shop owner) account; an email that belongs to a customer account is refused (403).
- **Shop Dashboard** (`/inventory`, the owner's only page): tab 1 **Stock & RFID** (stock levels, add products), tab 2 **Sales, Profit & Loss** (real figures from completed orders over the last 30 days: revenue, cost of goods, payroll, expenses, net profit or **loss**, top sellers), tab 3 **Live Store** (active bags, revenue, exit-gate security alarms).
- New `GET /api/admin/sales-summary?days=30` (admin/employee). `Product.costPrice` is new and optional; products without it are costed at 70% of price and flagged "estimated". Payroll and expenses are still entered in the page (not saved to the database yet).
- **Ports**: the app runs only on **5173** (`strictPort` is on, so Vite errors instead of moving to 5174). API is on 5000.

### Session logout and bag reuse (Oct 4, 2026)
- **One shopper per session, then the bag is freed.** New `endSession()` (`device.service.js`) runs on checkout, empty exit, shopper log-off, 30-min idle timeout and forced bag reset: session closed, bag set `idle`, pending QR expired, and a `session_ended` Socket.io event sent. The device simulator (`/device-sim`) shows "Payment done. Thank you!" for 4 s and then a **new QR**; the phone drops out of the old bag. The next shopper scans that QR and gets their own wallet mirrored.
- New: `GET /api/devices/state` (device: idle / in-use + shopper summary, for firmware recovery/polling) and `POST /api/devices/logoff` (customer: leave an **empty** bag; refused with 409 while items are inside). SmartBagPage has a "Log off from this bag" link and a **Done** button on the receipt.
- **Security fixes**: checkout and the exit gate now only act on the caller's **own** session (previously any logged-in user could check out someone else's bag); `POST /api/rfid/start-session` (typing a bag ID, which bypassed the QR) is now dev-only (`DEV_LOGIN=true`) and can never take over a bag in use.

### Zero-setup bag screen for demos (Oct 4, 2026)
- Open **`https://localhost:5173/device-sim`** on the laptop (customers also get a **Show Bag QR (demo screen)** link in the top bar, dev server only). It registers a demo bag `BAG-DEMO` through `POST /api/devices/dev-bootstrap` (404 unless `DEV_LOGIN=true`; re-keys the demo bag each load), and immediately shows the login QR - this stands in for the clip-on's OLED. Scan it with the phone's app (**Scan** tab) or camera. After checkout it says thank you and shows a new QR by itself.
- The manual device ID / secret form is still there for testing a real registered bag.
- **New bag per shopper (demo)**: when a session ends, `/device-sim` immediately boots the next bag (`BAG-101` -> `BAG-102` -> ...) and shows its new QR at once, with a "previous shopper paid Rs X" line under it - like the next customer picking up a different clip-on. The phone's cart shows that bag number.

### Shared cloud database (Oct 4, 2026)
- The app now runs on **MongoDB Atlas** (cluster `smart-ebag`, database `smart_ebag`), set through `MONGO_URI` in `backend/.env` (never committed or zipped). Local data was copied with `node backend/src/scripts/copyDatabase.js <sourceUri> <targetUri>` (replaces target collections, keeps indexes).
- Atlas **Network Access** must allow every machine that connects (currently the owner's IP; add `0.0.0.0/0` for the team demo and remove it afterwards). Rotate the database password after the demo.
"# SmartBag" 
"# SmartBag" 
