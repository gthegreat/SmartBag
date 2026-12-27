# Connect the ESP32 to SmartClip

1. Wiring (ESP32 <-> MFRC522): 3.3V-VCC, GND-GND, GPIO22-RST, GPIO19-MISO, GPIO23-MOSI, GPIO18-SCK, GPIO5-SDA(SS). Never use 5V on the MFRC522.
2. Find your laptop IP: `ipconfig`, then the IPv4 Address (for example 192.168.1.50). The laptop, ESP32 and phone must be on the same Wi-Fi.
3. In backend/.env set:  PUBLIC_APP_URL=https://192.168.1.50:5173   (so the QR link opens on a phone). Restart the backend.
4. Windows Firewall: allow inbound TCP 5000 and 5173 (Private networks).
5. Register the bag (run once):  cd backend  then  node src/scripts/createDevice.js BAG-101
   Copy the printed SECRET (shown only once).
6. Link tags to products: scan a tag, copy the UID from Serial Monitor (115200 baud), then in Compass edit the product's `rfidTags` array.
7. Open hardware/smartclip_esp32/smartclip_esp32.ino in Arduino IDE, fill in the 5 values at the top, upload.
8. Open the printed link on your phone, log in, and the bag is paired. Scan a tag, and the cart updates live in the web app.
