# Deploy end to end: GitHub -> Render (backend) -> Vercel (frontend)

1. GitHub: run push-to-github.bat (repo already linked, or paste your repo URL when asked).
2. MongoDB Atlas: Network Access -> Add IP Address -> 0.0.0.0/0. Use your Atlas URI as MONGO_URI.
3. Render: New -> Blueprint (uses render.yaml) or New -> Web Service with
   Root Directory `backend`, Build `npm install`, Start `npm start`.
   Fill the environment variables (type them in Render, never commit them):
   MONGO_URI, JWT_SECRET, CLIENT_URL = your Vercel address (no trailing slash), PUBLIC_APP_URL = same,
   RAZORPAY_* if you use payments. Add any other keys from backend/.env that you use (SMS/email).
   Test: https://<render-host>/api/products should show JSON. Seed once against Atlas if it is empty.
4. Edit frontend/vercel.json: replace YOUR-BACKEND-HOST with the Render host (no https://). Push again.
5. Vercel: Import the repo, Root Directory `frontend`, Framework Vite, Output `dist`.
   Optional for live cart updates: add env var VITE_SOCKET_URL = https://<render-host>
6. Login in production: NODE_ENV=production normally disables dev login; real OTP login needs an SMS/email provider key.
   Keep DEV_LOGIN off and DEMO_OTP unset on a public site.
7. ESP32: for a public backend use an https API_BASE (needs a WiFiClientSecure change in the firmware); on your own
   Wi-Fi use http://<laptop IPv4>:5000/api.

Checklist before sharing the link: no .env in GitHub, secrets rotated, Atlas password changed if it was ever shared.
