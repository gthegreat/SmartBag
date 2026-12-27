# Setup for a teammate (about 15 minutes)

You only need your own computer. No cloud account is required.

## 1. Install (once)
1. **Node.js 20 or newer**: https://nodejs.org (LTS)
2. **MongoDB Community Server**: https://www.mongodb.com/try/download/community
   - On Windows choose "Run as a Service" in the installer, so it starts by itself.
   - Check it works: open a terminal and run `mongosh` (or just make sure the "MongoDB" service is running).

## 2. Install the project
Open a terminal in this folder and run:

```bash
cd backend
copy .env.example .env        # Mac/Linux: cp .env.example .env
npm install
npm run seed                  # puts 6 sample products (with RFID tags) in the database
cd ../frontend
npm install
```

## 3. Run it (two terminals)
```bash
# terminal 1
cd backend && npm run dev     # API on http://localhost:5000

# terminal 2
cd frontend && npm run dev    # app on https://localhost:5173  (accept the certificate warning once)
```
Use **port 5173** only.

## 4. Try it
- Open `https://localhost:5173/login`.
- **Customer** tab: any 10-digit phone number, then the OTP **123456**.
- **Shop Owner** tab: any email, OTP **123456** (shows stock, sales, profit/loss).
- To see the bag QR: open `https://localhost:5173/device-sim` (it acts as the clip-on's screen). Scan it with the phone app, or open the link under the QR in another tab.

## 5. Where things are
| File | What it tells you |
|---|---|
| `PROBLEM_STATEMENT.md` | The idea and the work plan - read first |
| `PROJECT_STATUS_REPORT.md` | What is done / to do / risks |
| `DATABASE_ARCHITECTURE.md` | All collections and how apps must use them |
| `HANDOFF.md` | Architecture and the full API list |
| `HARDWARE_GUIDE.md` | How the ESP32 device talks to the backend |

## 6. Rules for working on the website
- Talk to the **backend API** (`/api/...`). Never connect to MongoDB from the website.
- Do not commit or send `backend/.env` (it holds secrets). Share `.env.example` only.
- Use the same response shapes and the same collections described in `DATABASE_ARCHITECTURE.md`.

## 7. Using the shared cloud database instead (optional)
The project owner may give you a MongoDB Atlas connection string. Put it in `backend/.env` as `MONGO_URI` and restart the backend. Everyone then sees the same data.

The project owner must also allow your computer in Atlas (**Network Access > Add IP Address > Allow Access from Anywhere**, or your own IP). If you get `MongoServerSelectionError` / a timeout, your IP is not allowed yet. Never commit or share the string in a public place; it contains the database password.

## Troubleshooting
- `ECONNREFUSED 27017`: MongoDB is not running. Start the "MongoDB" Windows service.
- Blank products page: run `npm run seed` in `backend`.
- Phone can't open the site: phone and laptop must be on the same Wi-Fi; allow port 5173 in the firewall; set `PUBLIC_APP_URL` in `backend/.env` to `https://<laptop-ip>:5173`.
