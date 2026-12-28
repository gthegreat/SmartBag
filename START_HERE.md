# Smart E-Bag: start here (Windows)

Local
1. Double-click `setup.bat` (installs packages, creates backend\.env from the template).
2. Open `backend\.env` and set MONGO_URI (local MongoDB or Atlas) and JWT_SECRET (any long random text).
3. Optional, first time only: `seed-products.bat` (loads sample products; it DELETES existing products).
4. Double-click `start-all.bat`. Open https://localhost:5173 (accept the certificate warning once).

GitHub
- Double-click `push-to-github.bat`. It shows what will be uploaded; .env and node_modules must NOT appear.

Online: see DEPLOY.md.  ESP32: see firmware/smart_ebag_bag/smart_ebag_bag.ino and HARDWARE_GUIDE.md.
