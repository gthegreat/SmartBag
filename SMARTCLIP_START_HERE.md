# SmartClip: start here

Full-stack RFID grocery cart platform (React + Vite + Tailwind, Node + Express, MongoDB, Socket.io).
Roles: Customer, Store Owner (admin), Inventory Manager (employee).

## Run it
1. `cd backend && copy .env.example .env` (Mac/Linux: `cp`)
2. Edit `backend/.env`: set `MONGO_URI` and `JWT_SECRET`.
   - Local MongoDB: leave the default `mongodb://localhost:27017/smartclip`
   - Atlas: `mongodb+srv://<db_username>:<db_password>@smart-ebag.q8ua1ct.mongodb.net/smartclip?appName=smart-ebag`
     (use your real DB user and password; in Atlas > Network Access, allow your IP)
3. `npm install && npm run seed && npm run dev`   (API on :5000)
4. In a second terminal: `cd frontend && npm install && npm run dev`   (app on https://localhost:5173)
5. Log in at `/login`. Customer: any 10-digit phone, OTP `123456`. Shop Owner: any email, OTP `123456`.
6. Open `/device-sim` to see the cart's clip-on screen and its QR code.

The rest of the documentation (HANDOFF.md, DATABASE_ARCHITECTURE.md, HARDWARE_GUIDE.md) still applies.
