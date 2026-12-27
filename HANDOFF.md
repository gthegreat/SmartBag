# 🛒 Smart E-Bag — Living Handoff & Architecture Document

> **Start with `PROBLEM_STATEMENT.md`** (idea, status, work plan). Also: `PROJECT_STATUS_REPORT.md` (team report), `DATABASE_ARCHITECTURE.md` (schemas).  
> **Document Status**: Active / Living Document  
> **Last Updated**: October 4, 2026  
> **System Architecture**: Node.js + Express + MongoDB + Socket.io + React + Vite + Tailwind CSS + IoT RFID Integration  

---

## 📌 1. Executive Summary & Project Overview

**Smart E-Bag** is a full-stack, IoT-enabled autonomous cashierless supermarket platform. Designed for high-efficiency retail environments, it eliminates traditional checkout lines by linking physical shopping bags/carts with 13.56 MHz RFID microchips, digital wallets, and automated store exit geofencing.

The system connects three core client roles into a unified real-time ecosystem:
1. 🛍️ **Customer / Shopper**: Self-service shopping with live Smart Bag tracking, automatic digital wallet billing, and digital invoices.
2. 🏪 **Store Owner / Admin**: Real-time store revenue analytics, live active bag session monitoring, and real-time Socket.io anti-theft exit gate security alarms.
3. 📦 **Inventory Manager / Employee**: Stock control, product creation, and attaching physical RFID tags using the **Manual RFID Hardware Scanner**.

---

## 👥 2. Primary Clients & Role-Based Usability Workflows

### 🛍️ Client Role A: Customer (Shopper)
* **Goal**: Frictionless, line-free shopping with real-time cart tracking and automatic wallet billing.
* **Key Use Cases**:
  - **📲 Mobile Phone + Direct OTP Login**: Login using 10-digit Indian phone number with direct SMS OTP verification.
  - **Connect Smart Bag**: Scan the dynamic QR on the bag's OLED; the account is mirrored onto the bag with no typing.
  - **Live Cart Display**: Real-time item additions/removals with speech audio feedback ("Wireless Headphones added").
  - **💳 Direct Bank Payment Gateway**: Top-up wallet using free simulated UPI / NetBanking / Debit Card direct account deduction with 3D Secure Bank OTP.
  - **Autonomous Checkout**: 1-click payment with 5% tax computation and instant printable tax invoice generation.
  - **Store Exit Geofencing**: Walk out of store gates with automatic wallet deduction.

### 🏪 Client Role B: Store Owner (Admin)
* **Goal**: High-level store operational monitoring, revenue tracking, and security gate oversight.
* **Key Use Cases**:
  - **📧 Email + Direct OTP Login**: Secure executive login via work email and OTP.
  - **Executive Analytics Dashboard**: Monitor Total Revenue, Active Cart Sessions, Product Count, and Registered Customers.
  - **Live Active Bag Monitoring**: Real-time table tracking all in-store active shopper bags via Socket.io.
  - **🚨 Anti-Theft Security Alarm Console**: Visual and audio alarm alert when a customer attempts store exit without sufficient wallet funds.

### 📦 Client Role C: Inventory Manager (Employee)
* **Goal**: Product catalog management, stock replenishment, physical RFID tag pairing, and monthly profitability control.
* **Key Use Cases**:
  - **📧 Email + Direct OTP Login**: Dedicated login portal for inventory staff.
  - **Manual RFID Hardware Scanner**: Scan 13.56 MHz RFID tags using hardware readers or simulated scan signals.
  - **Inventory Creation & Editing**: Create new products, assign prices (₹ INR), compare MRPs, upload images, and set stock quantities.
  - **📊 Monthly Financial & Payroll Manager**: Track gross monthly sales, COGS, employee salaries register, store operational expenses, net profit, and net margin %. Export CSV statements.


---

## 🏗️ 3. Architecture & Technical Implementation

```
[ ESP32 / MFRC522 RFID Hardware ] ──(Wi-Fi / HTTP POST)──┐
                                                           ▼
[ Client Browser / React App ] ◄──(Socket.io WebSockets)─── [ Express.js Backend API ]
   • Customer Portal                                         • Auth & JWT Service
   • Admin Store Console                                     • RFID & Session Controller
   • Inventory Manager Portal                                • Wallet & Checkout Service
                                                           │
                                                           ▼
                                                   [ MongoDB Database ]
```

### Key Modules Implemented:
1. **Authentication & Role Authorization (`auth.service.js`)**:
   - Supports roles: `customer`, `admin`, `employee`.
   - Dynamic OTP by default; **temporary demo mode** `DEMO_OTP=123456` in `.env` accepts a fixed code (never in production). Legacy fixed password `12345678` still accepted for email/password login - remove before production.
   - Dynamic user auto-provisioning for testing.
   - Protected routes in frontend (`ProtectedRoute.jsx`) and backend (`authorize('admin', 'employee')`).

2. **Product Catalog & Manual RFID Scanner (`product.service.js`, `ManualRfidScanner.jsx`, `AddProductModal.jsx`)**:
   - Product schema with `rfidTags` indexing.
   - Integrated manual RFID scanner for inventory managers with hardware beep sound effects and chip simulation.

3. **Smart Bag Real-Time Session Engine (`rfid.service.js`, `socketClient.js`)**:
   - Socket.io room joining (`session:join`) for instant cart updates when RFID tags are scanned.
   - Speech Synthesis voice feedback on item scan.

4. **Digital Wallet & Autonomous Checkout (`wallet.service.js`, `checkout.service.js`)**:
   - Starting bonus balance (₹10,000.00).
   - Wallet balance updates (**not yet atomic - see DATABASE_ARCHITECTURE.md section 6, must fix before production**), order number generation, tax calculation, and tax invoice modal.

5. **Store Exit Geofence & Anti-Theft Security Gate (`geofence.service.js`)**:
   - Gate exit simulation.
   - Triggers `security_alert` Socket.io broadcast to Admin Store Console if balance shortfall occurs.

---

6. **Session-based QR Login & Device Auth (`device.service.js`, `deviceAuth.middleware.js`, `PairPage.jsx`, `DeviceSimulatorPage.jsx`)**:
   - Each bag registers as a `Device` with a hashed secret; hardware authenticates with `x-device-id` / `x-device-secret`.
   - Bag requests a one-time 2-minute QR (`/api/devices/pairing`); a logged-in phone scanning it hits `/pair?t=...` -> `POST /api/devices/pair` starts the shopping session and notifies the bag live (`pair_success`).
   - `/api/rfid/scan` now requires device auth; responses include `totals` (subtotal, tax, grandTotal, balance); items the wallet can't cover get HTTP 402 + `balance_low`.
   - In-app camera scanner at `/scan` (`ScanBagPage.jsx`, `html5-qrcode`); dev server runs HTTPS (self-signed) because phone cameras require a secure context.
   - Idle sessions (30 min) are auto-abandoned. `/device-sim` simulates the OLED for hardware-free testing.

7. **Dynamic OTP login (hardened)**: `crypto.randomInt` OTPs, hashed, 10 min expiry, 5 attempts, 30 s resend cooldown, no universal OTP, never returned in responses. Delivery by SMS gateway and/or Gmail SMTP.

## 🚀 4. Quick Execution & API Reference

### Terminal Commands to Run:
```bash
# Backend (Port 5000)
cd backend && npm run dev

# Frontend (Port 5173)
cd frontend && npm run dev
```

### API Endpoint Summary:
| Method | Endpoint | Auth Required | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register user with role (`customer`, `admin`, `employee`) |
| `POST` | `/api/auth/login` | Public | Log in user and generate JWT tokens |
| `GET` | `/api/products` | Public | Fetch products with category search & pagination |
| `POST` | `/api/products` | Admin / Employee | Create product with attached RFID tags |
| `POST` | `/api/rfid/start-session` | Protected | Link customer user account to Smart Bag ID |
| `POST` | `/api/rfid/scan` | Device (`x-device-id`/`x-device-secret`) | Scan RFID tag into the bag; returns totals + balance |
| `POST` | `/api/rfid/simulate-scan` | Protected | Customer simulates a scan on own active bag |
| `POST` | `/api/devices/pairing` | Device | Get fresh login QR (`force:true` = reset bag) |
| `GET` | `/api/devices/pairing/:token` | Device | Poll QR scan status |
| `POST` | `/api/devices/pair` | Protected | Phone claims scanned QR, starts session |
| `POST` | `/api/devices/logoff` | Protected | Shopper leaves an empty bag; bag freed, device shows new QR |
| `GET` | `/api/devices/state` | Device | idle / in-use (+ shopper name, total, balance) for firmware |
| `GET` | `/api/rfid/active-session` | Protected | Live session + wallet totals (restores `/bag` after a scan) |
| `GET` | `/api/admin/sales-summary` | Admin / Employee | Real sales, COGS, gross profit, top products (last N days) |
| `POST` | `/api/devices` | Admin | Register a bag, returns secret once |
| `POST` | `/api/checkout/process` | Protected | Perform autonomous wallet payment |
| `POST` | `/api/geofence/exit-gate` | Protected | Simulates store exit gate check |
| `GET` | `/api/admin/analytics` | Admin / Employee | Fetch store metrics & total revenue |
| `GET` | `/api/admin/sessions` | Admin / Employee | Fetch all active live shopping bag sessions |

---

## 💡 5. Next Steps & Recommended Enhancement Roadmap

To further elevate the Smart E-Bag application for commercial deployment, the following features are recommended:

1. **📊 Visual Sales & Revenue Analytics Charts**: Integrate Recharts/Chart.js on the Admin Console for daily revenue trends, top-selling RFID items, and peak shopping hours.
2. **🏷️ Dual Barcode / QR Code Scanner**: Support camera-based QR/Barcode scanning alongside RFID for legacy products.
3. **🔔 Real-time SMS & Email Receipt Notifications**: Send Twilio SMS or Nodemailer PDF invoices directly to customer phones upon checkout.
4. **🏬 Multi-Gate Security System**: Expand geofencing to support multiple numbered store exits (Gate #1 North, Gate #2 South) on the admin console.
5. **🖨️ PDF Invoice Download & Print**: Add 1-click PDF download for tax invoices using `jsPDF` or `html2pdf`.

---

## 6. Open Items / Status (updated Oct 4, 2026)

- **Oct 4 (Atlas)**: database moved to MongoDB Atlas for shared live data (see README). Open: allow teammates' IPs in Atlas Network Access, rotate the DB password after the demo, remove `0.0.0.0/0` afterwards.
- **Oct 4 (demo screen)**: `/device-sim` is zero-setup in dev (`POST /api/devices/dev-bootstrap`, `BAG-DEMO`) - laptop shows the QR like the OLED will, phone scans it. Remove the endpoint with `DEV_LOGIN`.
- **Oct 4 (session logout)**: `endSession()` frees the bag after checkout / empty exit / log off / idle / reset, emits `session_ended`, device shows a new QR for the next shopper. Checkout + exit gate now verify session ownership; manual bag-ID start is dev-only. Done: "close the session on the device". Still open: real firmware, gateway, exit-gate hardware.
- **Oct 4 (two logins)**: only Customer (phone) and Shop Owner (email, role `admin`) logins; owner lands on `/inventory` with Stock, Sales/Profit/Loss (real, `GET /api/admin/sales-summary`) and Live Store tabs. Open: save payroll/expenses to the DB, add costPrice to the Add Product form, retire the `/admin` route and `employee` role if unused.
- **Oct 4 (demo OTP)**: `DEMO_OTP=123456` set in `backend/.env` so first login works without SMS/email. applies to phone, admin/inventory email login and email verification. REMOVE it (and configure `TWOFACTOR_API_KEY` / SMTP) for the real-time OTP demo. Razorpay still deferred.
- **Oct 4**: scan-first phone UX - customer login lands on `/scan`, Home hero button, mobile bottom tab bar, `/bag` now restores the active session and shows wallet balance (previously blank after a scan).

- **Done**: QR session login, device secret auth on scan, balance/total on scan, low-balance block, idle-session expiry, hardware contract documented in `HARDWARE_GUIDE.md`.
- **Needs your setup**: delivery credentials in `backend/.env` (`SMTP_USER`/`SMTP_PASS` for a Gmail app password, and/or `TWOFACTOR_API_KEY`) - without one, no OTP can be delivered and phone login cannot complete. Windows firewall may need an inbound rule for TCP 5173 for phone testing.
- **TEMPORARY dev login**: `POST /api/auth/dev-login` + a dashed button on the customer login tab (dev server only), gated by `DEV_LOGIN=true`. Lets a phone log in with just a phone number until OTP delivery is configured. Remove it (see README) before any real deployment.
- **Phone testing**: open `https://<laptop-ip>:5173` (accept the self-signed certificate warning once), log in, then use **Scan Bag**.
- **Not done yet**: ESP32 firmware for OLED/QR (contract is in the hardware guide), Razorpay top-ups, admin device-status view, charge-on-"Finish" vs exit-gate decision (both exist today), removal of the `12345678` fallback password.
