# Smart E-Bag - Project Status Report

**Date:** October 4, 2026  |  **Stage:** Working software prototype (web app + backend). Hardware firmware, real payments and real OTP are not done yet.

## 1. The idea (one paragraph)
Smart E-Bag is **FASTag for shopping**. A small clip-on device (ESP32 + RFID reader + OLED screen) clips onto any shopping bag. The OLED shows a **dynamic QR code**. The shopper scans it with the phone app (already logged in, no OTP), and the shopper's **wallet is mirrored on the device**. Dropping a tagged product in the bag adds it (RFID); the OLED shows the running total and wallet balance. When shopping ends, the amount is **deducted from the wallet automatically**, the shopper is **logged off the device**, and the device shows a **new QR for the next shopper**. No cashier, no queue. Wallet top-ups go through a payment gateway, so the customer never depends on the shop owner to pay.

Full detail: `PROBLEM_STATEMENT.md`.

## 2. What has been done

### Shopper side
- Login with **mobile number + OTP** (temporary fixed OTP `123456` for demos).
- **Session login by QR**: scan the bag's QR in the app (in-app camera, or the phone's camera app) -> session starts, **no OTP needed again**.
- **Live cart** on the phone, updating instantly as items are scanned, with voice feedback and the **wallet balance** shown.
- **Low-balance protection**: an item the wallet cannot cover is refused, with the amount to add.
- Wallet with top-up (simulated), transaction history, **one-tap checkout**, 5% tax, **invoice** and order history.
- Phone-friendly layout with a bottom tab bar and a big **Scan** button; login lands on the scan screen.

### Device / session side
- Each bag is a registered **device with its own secret key**; the bag identity is never taken from user input.
- **Dynamic QR**: random, **single-use, expires in 2 minutes**, only the newest QR on a bag works.
- **Session logout**: after payment (or empty exit, log-off, 30 min idle, reset) the bag is freed, the shopper is logged off, the device is told (`session_ended`) and a **new QR** appears. Each shopper gets a different bag number in the demo (BAG-101, 102, ...).
- **Device simulator** at `/device-sim` acts as the OLED so the whole flow can be demonstrated with no hardware: it shows the QR on the laptop, the shopper's name, total and balance.
- Device state endpoint for firmware recovery (`GET /api/devices/state`).

### Shop owner side
- **One owner login** (email + OTP) and one dashboard with three tabs:
  - **Stock & RFID**: stock levels, add/edit products, attach RFID tags.
  - **Sales, Profit & Loss**: real revenue, cost of goods, payroll, expenses, net profit or **loss**, top sellers (from real orders).
  - **Live Store**: bags active now, revenue, **exit-gate security alarm** for unpaid items.
- Only two logins exist: **Customer** and **Shop Owner**.

### Engineering
- Node.js + Express + MongoDB + Socket.io backend; React + Vite + Tailwind frontend.
- **Security fixes made:** checkout and exit gate only act on the caller's own session (previously any user could check out someone else's bag); typing a bag ID to start a session (which skipped the QR) is dev-only; customer emails cannot enter the owner area; OTPs are hashed, expire in 10 minutes and are limited to 5 tries.
- **Database moved to the cloud (MongoDB Atlas)** so the whole team shares the same live data; tested end to end (login, QR pairing, checkout, dashboard).
- **Database architecture documented** (9 collections, relationships, flows, known weaknesses): `DATABASE_ARCHITECTURE.md`.
- Documentation: `PROBLEM_STATEMENT.md`, `HANDOFF.md`, `README.md`, `HARDWARE_GUIDE.md` (device API contract), `DATABASE_ARCHITECTURE.md`, `USER_TESTING_GUIDE.md`.
- Tested against the running backend (QR pairing, one-time use, two shoppers in turn, session logout events, wallet blocking). **Not yet tested on a real phone browser or on hardware.**

## 3. What needs to be done (in priority order)

### Must do for the real demo
1. **Payment gateway** (Razorpay or similar): real wallet top-up by UPI/card/net banking. Wallet must only be credited after the gateway's **verified webhook**, never on the browser's word; handle failures, retries and refunds.
2. **Real OTP by SMS/email**: remove the fixed `123456`, configure an SMS provider (e.g. 2Factor) and/or Gmail SMTP. The real OTP logic already exists.
3. **ESP32 firmware**: connect to Wi-Fi, request and draw the QR, show name/total/balance, send RFID reads, react to session end and show a new QR, ignore duplicate tag reads, survive Wi-Fi loss. The contract is in `HARDWARE_GUIDE.md`.
4. **Pick the OLED size** and test the QR on the real screen (see Attention list).
5. **Host on a real HTTPS domain** (the QR currently points to a laptop IP with a self-signed certificate).
6. **Decide the checkout moment**: charge when the shopper taps *Finish*, or when the bag passes a physical **exit gate**? Both exist today as software; an exit-gate reader has not been designed.

### Should do
- Save **payroll and expenses** in the database (currently lost on page refresh); add a **cost price** field to Add Product (profit is estimated at 70% where missing).
- Stock history and low-stock alerts; sales charts; export reports from real data.
- A way to **register and manage bags** (admin screen), see bag status, revoke a lost device.
- Receipts by SMS/email, PDF invoices, refunds/returns.
- A native mobile app or installable PWA (today the phone app is the web app).

### Later
Multi-store / multi-gate, offers and loyalty, analytics, anti-theft improvements.

## 4. Where attention is needed (risks)

| # | Area | Problem | Action |
|---|---|---|---|
| 1 | **Wallet double-spend** | Wallet deduction reads, subtracts and saves, which is **not atomic**; two simultaneous checkouts can spend the same money | Make it one atomic update and wrap checkout in a database transaction (details in `DATABASE_ARCHITECTURE.md` section 6) |
| 2 | **Checkout not all-or-nothing** | Wallet is charged first; if order/invoice/stock fails the customer is charged with no order | Same database transaction |
| 3 | **Payment security** | Credit the wallet only from a signature-verified gateway webhook, with idempotency | Build into the gateway work; add gateway fields to `transactions` |
| 4 | **Demo shortcuts left in the code** | Fixed OTP `123456`, dev quick-login (no OTP), fixed password `12345678`, simulated top-up and gate, wallet starting at Rs 10,000 | Remove all before any real use (full list in `PROBLEM_STATEMENT.md` section 6) |
| 5 | **QR on a small OLED** | A 0.96" 128x64 screen draws the QR about 0.25 mm per square; phones will struggle | Use a 1.5" 128x128 or bigger OLED, or shorten the link/token; draw a light background with dark squares and a white border; test on the real screen |
| 6 | **Shoplifting** | Someone can remove or swap a tag, or leave without finishing | Decide acceptable risk; exit-gate check; tamper-evident tags |
| 7 | **Duplicate / missed RFID reads** | The same tag read twice toggles the item in then out | Firmware debounce; confirm behaviour with the real reader |
| 8 | **Wi-Fi in store** | Device offline mid-session | Retry queue and state recovery (`GET /api/devices/state` exists); decide the offline rule |
| 9 | **Database integrity** | No rule stopping two active sessions per bag/user; random order/invoice numbers can collide; money stored as decimals; stock can go negative under load | See `DATABASE_ARCHITECTURE.md` section 6 |
| 10 | **Phone testing** | Camera needs HTTPS; the laptop IP changes per Wi-Fi; Windows firewall must allow port 5173 | Update `PUBLIC_APP_URL` in `backend/.env`; move to a real domain |
| 11 | **Untested paths** | Real-phone scanning, real hardware, multi-user load | Schedule device and load testing |
| 12 | **Privacy / legal** | Stores phone, email, purchase history; payments | Privacy policy, consent, gateway KYC, GST invoice format |

## 5. Decisions we still need from the group
1. Charge on **Finish** or at an **exit gate**?
2. **OLED size** / hardware kit and who builds the firmware?
3. **Payment gateway** choice and who owns the account (KYC)?
4. **SMS provider** for OTP?
5. **Domain / hosting** for the demo?
6. Native mobile app, or keep the web app as the phone app?

## 6. How to run the demo today
1. Start MongoDB, then `cd backend && npm run dev` (port 5000) and `cd frontend && npm run dev` (port **5173**).
2. Laptop: open `https://localhost:5173/device-sim` -> it shows the bag QR (acts as the OLED).
3. Phone (same Wi-Fi): open `https://<laptop-ip>:5173`, accept the certificate warning, log in (any 10-digit number, OTP `123456`), tap **Scan**, scan the laptop's QR.
4. Use the simulator's *Scan item* buttons, watch the phone and the "OLED" update, then check out. The laptop shows a new QR on a new bag number.
5. Shop owner: log in with any email (OTP `123456`) on the **Shop Owner** tab to see stock, sales, profit/loss and the live store.
