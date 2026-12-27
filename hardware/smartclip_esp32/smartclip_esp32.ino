/*
  SmartClip ESP32 + MFRC522 firmware
  Flow: pair (QR) -> wait for shopper to claim -> scan tags -> end session -> new QR.
  Libraries (Arduino IDE > Library Manager): "MFRC522" by GithubCommunity, "ArduinoJson" v7 by Benoit Blanchon.
  Board: "ESP32 Dev Module".
*/
#include <WiFi.h>
#include <HTTPClient.h>
#include <SPI.h>
#include <MFRC522.h>
#include <ArduinoJson.h>

// ====== EDIT THESE 4 LINES ======
const char* WIFI_SSID     = "YOUR_WIFI_NAME";
const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";
const char* SERVER_BASE   = "http://192.168.1.50:5000";   // your laptop's IPv4 address, port 5000
const char* DEVICE_ID     = "BAG-101";
const char* DEVICE_SECRET = "PASTE_SECRET_FROM_createDevice";
// ================================

#define SS_PIN  5
#define RST_PIN 22
MFRC522 rfid(SS_PIN, RST_PIN);

enum State { NEED_QR, WAIT_CLAIM, IN_SESSION };
State state = NEED_QR;
String pairToken = "";
unsigned long qrIssuedAt = 0, qrTtlMs = 100000, lastPoll = 0, lastState = 0, lastScanAt = 0;
String lastTag = "";

// Sends one request with device headers; returns HTTP code and fills `out` with the JSON "data" part.
int call(const char* method, const String& path, const String& body, JsonDocument& out) {
  if (WiFi.status() != WL_CONNECTED) return -1;
  HTTPClient http;
  http.begin(String(SERVER_BASE) + path);
  http.addHeader("Content-Type", "application/json");
  http.addHeader("x-device-id", DEVICE_ID);
  http.addHeader("x-device-secret", DEVICE_SECRET);
  int code = (String(method) == "GET") ? http.GET() : http.POST(body);
  if (code > 0) {
    String res = http.getString();
    JsonDocument doc;
    if (!deserializeJson(doc, res)) {
      if (doc["data"].is<JsonObject>()) out.set(doc["data"]); else out.set(doc);
      if (doc["message"].is<const char*>()) out["_message"] = doc["message"].as<const char*>();
    }
  }
  http.end();
  return code;
}

void requestQr() {
  JsonDocument d;
  int code = call("POST", "/api/devices/pairing", "{}", d);
  if (code == 200 || code == 201) {
    pairToken = d["token"].as<String>();
    qrTtlMs = max(10, (int)(d["expiresInSec"] | 120) - 8) * 1000UL;
    qrIssuedAt = millis();
    Serial.println("\n=== SCAN THIS TO LOG IN (open on your phone) ===");
    Serial.println(d["qrUrl"].as<String>());
    Serial.println("================================================");
    state = WAIT_CLAIM;
  } else {
    Serial.printf("Pairing request failed (HTTP %d). Check SERVER_BASE / DEVICE_ID / SECRET.\n", code);
    delay(3000);
  }
}

void pollClaim() {
  if (millis() - qrIssuedAt > qrTtlMs) { state = NEED_QR; return; }
  if (millis() - lastPoll < 2000) return;
  lastPoll = millis();
  JsonDocument d;
  int code = call("GET", "/api/devices/pairing/" + pairToken, "", d);
  if (code != 200) return;
  String status = d["status"].as<String>();
  if (status == "claimed") {
    Serial.println("Welcome, " + d["userName"].as<String>() + "! Start scanning items.");
    state = IN_SESSION;
    lastState = millis();
  } else if (status == "expired") {
    state = NEED_QR;
  }
}

void checkStillInSession() {
  if (millis() - lastState < 4000) return;
  lastState = millis();
  JsonDocument d;
  if (call("GET", "/api/devices/state", "", d) == 200 && d["state"].as<String>() == "idle") {
    Serial.println("Session ended. Thank you! Logged out.");
    delay(2000);
    state = NEED_QR;
  }
}

String readTag() {
  if (!rfid.PICC_IsNewCardPresent() || !rfid.PICC_ReadCardSerial()) return "";
  String tag = "";
  for (byte i = 0; i < rfid.uid.size; i++) {
    if (rfid.uid.uidByte[i] < 0x10) tag += "0";
    tag += String(rfid.uid.uidByte[i], HEX);
  }
  tag.toUpperCase();
  rfid.PICC_HaltA();
  rfid.PCD_StopCrypto1();
  return tag;
}

void scanTag(const String& tag) {
  JsonDocument d;
  int code = call("POST", "/api/rfid/scan", "{\"rfidTag\":\"" + tag + "\"}", d);
  if (code == 200 || code == 201) {
    Serial.printf("Added. Total: Rs %.2f | Wallet: Rs %.2f\n",
                  d["totals"]["grandTotal"] | 0.0, d["totals"]["balance"] | 0.0);
  } else if (code == 402) {
    Serial.println("Wallet balance too low: " + d["_message"].as<String>());
  } else if (code == 404) {
    Serial.println("Not recognised, or no active session: " + d["_message"].as<String>());
  } else {
    Serial.printf("Scan failed (HTTP %d)\n", code);
  }
}

void setup() {
  Serial.begin(115200);
  SPI.begin();
  rfid.PCD_Init();
  Serial.print("Connecting to Wi-Fi");
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  while (WiFi.status() != WL_CONNECTED) { delay(500); Serial.print("."); }
  Serial.println("\nConnected. ESP32 IP: " + WiFi.localIP().toString());
}

void loop() {
  if (WiFi.status() != WL_CONNECTED) { WiFi.reconnect(); delay(2000); return; }
  switch (state) {
    case NEED_QR:    requestQr(); break;
    case WAIT_CLAIM: pollClaim(); break;
    case IN_SESSION: {
      checkStillInSession();
      String tag = readTag();
      if (tag.length() && !(tag == lastTag && millis() - lastScanAt < 1500)) {
        Serial.println("Tag: " + tag);
        scanTag(tag);
        lastTag = tag; lastScanAt = millis();
      }
      break;
    }
  }
  delay(40);
}
