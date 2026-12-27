# 🛒 Smart E-Bag — Full Application & Testing Guide

Welcome to **Smart E-Bag**, an IoT-enabled Autonomous Shopping, RFID Product Management & Automated Checkout Web Application.

---

## 📱 About the Application

**Is this an application?**  
Yes! This is a **full-stack progressive web application (Web App)** designed for modern cashierless retail stores (similar to Amazon Go). It consists of:
- **Frontend App (`http://localhost:5173`):** Built with React, Vite, Tailwind CSS, Lucide Icons, and Web Speech Synthesis API.
- **Backend API (`http://localhost:5000`):** Built with Node.js, Express, MongoDB, and Socket.io real-time WebSockets.
- **IoT Hardware & RFID Scanner:** Manual RFID Scanner for product inventory + ESP32 / MFRC522 physical RFID scanners communicating over Wi-Fi.

---

## 🔑 Quick Login Credentials & Testing Cheat-Sheet

To make testing effortless, the application includes quick test defaults:

| Role / Feature | Credentials / Details |
| :--- | :--- |
| **Frontend App URL** | `http://localhost:5173` |
| **Backend API URL** | `http://localhost:5000` |
| 🛍️ **Customer Demo Account** | Email: `customer@example.com` <br/> Password: **`12345678`** |
| 🛡️ **Admin / Manager Account** | Email: `admin@smartbag.com` <br/> Password: **`12345678`** |
| **Universal Dev Password** | **`12345678`** *(Works for any email)* |
| **Universal Dev OTP** | **`123456`** *(Pre-filled on verification page)* |
| **Default Wallet Starting Balance** | **₹500.00** (or $500.00) |
| **Test Smart Bag ID** | **`BAG-101`** |

---

## 🧪 Comprehensive Test Cases to Run

### 1️⃣ Test Case 1: Customer vs Admin Role Selection on Signup & Login
- **Signup Page (`http://localhost:5173/register`)**:
  1. Open `/register` in your browser.
  2. Notice the top **Account Type Selector** tabs: 🛍️ **Customer Account** vs 🛡️ **Admin / Manager**.
  3. Select 🛡️ **Admin / Manager**, enter Name (e.g., `Store Admin`), Email (e.g., `admin2@smartbag.com`), and Password (`12345678`).
  4. Click **Create Account**. Verify that registration completes and assigns the `admin` role.
  5. Check the bottom footer links: **🛍️ Customer Login Page** and **🛡️ Admin Login Page**.

- **Login Page (`http://localhost:5173/login`)**:
  1. Open `/login` in your browser.
  2. Click the 🛡️ **Admin / Manager** tab — notice the card transforms into a dark purple/slate Store Console theme.
  3. Click **🛡️ Demo Admin** button — it pre-fills `admin@smartbag.com` and `12345678`.
  4. Click **Log In to Store Console**. You will be logged in and automatically redirected to the `/admin` Manager Dashboard!
  5. Log out, then click **🛍️ Demo Customer** on `/login` — it pre-fills `customer@example.com` and logs into the Customer Portal.

---

### 2️⃣ Test Case 2: Product Addition with Manual RFID Hardware Scanner
- **Where to test**: Admin Dashboard (`http://localhost:5173/admin`) or Products Page (`http://localhost:5173/products`).
- **Steps**:
  1. Log in as an **Admin / Manager** (`admin@smartbag.com` / `12345678`).
  2. Go to **`http://localhost:5173/admin`** or **`http://localhost:5173/products`**.
  3. Click the **➕ Add Product (RFID Scanner)** button.
  4. Fill in the product details:
     - **Product Name**: `Wireless Gaming Earbuds`
     - **Category**: `Electronics`
     - **Price (₹)**: `1999.00`
     - **Stock**: `20`
     - **Image URL**: `https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=800&q=80`
  5. In the **📡 RFID Hardware Tag Assignment & Scanner** section:
     - Type a custom tag code (e.g. `TAG-EARBUDS-999`) and click **Add**.
     - Or click **⚡ Simulate RFID Scan** — the scanner emits a hardware beep tone and auto-reads a simulated physical 13.56 MHz RFID chip!
     - Attached RFID tags appear as interactive badge chips.
  6. Click **Save Product with RFID**.
  7. **Expected Result**: Toast notification confirms creation, and the new item with its scanned RFID tag appears instantly in the products catalog!

---

### 3️⃣ Test Case 3: Customer Smart Bag Session & Item Scanning
- **Steps**:
  1. Log in as a **Customer** (`customer@example.com` / `12345678`).
  2. Go to **Smart Bag** (`http://localhost:5173/bag`).
  3. Type Bag ID **`BAG-101`** and click **Connect**.
  4. Scroll down to the **Simulate Physical RFID Item Scan** panel:
     - Click **"+ Headphones"** (`₹4,999.00`) → Item drops live into your bag with real-time audio announcement (*"Wireless Smart Headphones dropped"*).
     - Click **"+ Water Bottle"** (`₹799.00`) or **"+ Smart Watch"** (`₹2,499.00`).
     - Click an item again to simulate removing it from your bag.
  5. Open another tab at `http://localhost:5173/admin` — notice **Live Active Smart Bag Sessions Table** updates real-time via Socket.io!

---

### 4️⃣ Test Case 4: Autonomous Digital Wallet Checkout & Invoices
- **Steps**:
  1. With items in your Smart Bag (`http://localhost:5173/bag`), click **Proceed to Autonomous Checkout**.
  2. **Expected Result**:
     - Payment is auto-deducted from your Digital Wallet.
     - An itemized **Tax Invoice & Receipt Modal** pops up on screen.
     - Audio feedback confirms: *"Autonomous payment completed. Thank you for shopping!"*
  3. Navigate to **Orders Page** (`http://localhost:5173/orders`) to inspect order history & receipts.

---

### 5️⃣ Test Case 5: Store Exit Geofencing & Anti-Theft Security Alarm
- **Steps**:
  1. **Normal Exit**: Drop items within your wallet balance into `BAG-101` and click **🚶 Walk Out of Store (Geofence Exit Auto-Payment)**. Payment is processed automatically.
  2. **🚨 Security Theft Alarm**:
     - Check your Digital Wallet balance at `http://localhost:5173/wallet`.
     - Drop items into your Smart Bag that exceed your wallet balance (e.g. Headphones ₹4,999).
     - Click **🚶 Walk Out of Store (Geofence Exit Auto-Payment)**.
     - **Expected Result**:
       - Audio alarm triggers: *"Security Alert! Insufficient wallet balance for store exit."*
       - Switch to the Admin Console (`http://localhost:5173/admin`) — a flashing red **🚨 SECURITY ALARM: Unpaid Items Store Exit Gate Alert** banner pops up live with customer bag shortfall details!

---

## 🛠️ Summary of URLs & Ports

- **Frontend Application**: `http://localhost:5173`
- **Backend API**: `http://localhost:5000`
- **MongoDB Database**: Connected via `MONGO_URI`
