//  E-Plantary — ESP32 Firmware v1.0
//  Smart Plant Monitoring & Auto Watering System
//
//  Hardware Wiring:
//   DHT22  VCC  → ESP32 3V3
//   DHT22  GND  → ESP32 GND
//   DHT22  DATA → GPIO4
//   Soil   VCC  → ESP32 3V3
//   Soil   GND  → ESP32 GND
//   Soil   AOUT → GPIO34
//   Relay  VCC  → VIN (5V)
//   Relay  GND  → GND
//   Relay  IN   → GPIO26
//   Pump   (+)  → Relay NO
//   Pump   (-)  → GND adaptor
//
//  Required Libraries (install via Arduino Library Manager):
//   - "DHT sensor library" by Adafruit       ≥ 1.4.6
//   - "Adafruit Unified Sensor"              ≥ 1.1.14
//   - "PubSubClient" by Nick O'Leary        ≥ 2.8.0
//   - "ArduinoJson" by Benoit Blanchon      ≥ 7.x
//   - WiFiClientSecure (bundled with ESP32 board package)
//
//  Board: ESP32 Dev Module (via Espressif ESP32 board package)
// ============================================================

#include <ArduinoJson.h>
#include <DHT.h>
#include <PubSubClient.h>
#include <WiFi.h>
#include <WiFiClientSecure.h>

// ─── 🔧 KONFIGURASI — Wajib diisi ────────────────────────
const char *WIFI_SSID = "Rya";             // ← Ganti
const char *WIFI_PASSWORD = "rayaryayaya"; // ← Ganti

// Broker MQTT (HiveMQ Cloud)
const char *MQTT_HOST =
    "dd5e605b64124edca445c975cb55779f.s1.eu.hivemq.cloud"; // ← Ganti
const int MQTT_PORT = 8883;                                // TLS/SSL port
const char *MQTT_USER = "rraya";                           // ← Ganti
const char *MQTT_PASS = "Rayarya77";                       // ← Ganti
const char *MQTT_CLIENT = "esp32-eplantary-001";

// ─── MQTT Topics ──────────────────────────────────────────
const char *TOPIC_TEMP = "eplantary/sensor/temperature";
const char *TOPIC_HUM = "eplantary/sensor/humidity";
const char *TOPIC_SOIL = "eplantary/sensor/soil";
const char *TOPIC_STATUS = "eplantary/sensor/status";
const char *TOPIC_PUMP_CMD = "eplantary/control/pump";
const char *TOPIC_PUMP_TIMED = "eplantary/control/pump/timed";
const char *TOPIC_SCHEDULE = "eplantary/schedule/sync";
const char *TOPIC_THRESHOLD = "eplantary/settings/threshold";
const char *TOPIC_WATERING_MODE = "eplantary/settings/watering_mode";

// ─── Hardware Pins ────────────────────────────────────────
#define DHT_PIN 4 // GPIO4  — DHT22 DATA
#define DHT_TYPE DHT22
#define SOIL_PIN 34  // GPIO34 — Soil Sensor AOUT (ADC)
#define RELAY_PIN 26 // GPIO26 — Relay IN

// ─── Kalibrasi Soil Sensor ────────────────────────────────
// ⚠️  WAJIB KALIBRASI:
//   1. Buka Serial Monitor, baca nilai RAW ADC
//   2. Sensor di udara (kering)   → catat nilainya → SOIL_DRY_VALUE
//   3. Sensor dicelup air (basah) → catat nilainya → SOIL_WET_VALUE
#define SOIL_DRY_VALUE 4095 // ADC ketika sensor kering (0%)
#define SOIL_WET_VALUE 1500 // ADC ketika sensor basah (100%)
#define AUTO_WATER_ADC_THRESHOLD                                               \
  2374 // Batas ADC untuk kelembapan 40% (siram jika kurang dari 2374)

// ─── Config ───────────────────────────────────────────────
#define SENSOR_INTERVAL_MS 3000      // Interval publish sensor data (ms)
#define AUTO_PUMP_DURATION 60        // Durasi auto-watering (detik)
#define AUTO_WATER_COOLDOWN_MS 2000  // Cooldown 2 detik setelah pompa mati (mencegah relay chattering)

// ─── Global Objects ───────────────────────────────────────
DHT dht(DHT_PIN, DHT_TYPE);
WiFiClientSecure wifiClient;
PubSubClient mqtt(wifiClient);

// Forward Declarations
void publishSensorData();
void checkSoilAndAutoWater();

// ─── State Variables ──────────────────────────────────────
unsigned long lastSensorSend = 0;
unsigned long lastSoilCheck = 0; // Waktu terakhir pengecekan sensor tanah (respons cepat)
unsigned long pumpStopTime = 0;
unsigned long lastPumpOffTime = 0; // Waktu terakhir pompa mati (untuk cooldown)
bool pumpTimedActive = false;
float soilThreshold = 40.0; // Default threshold (%) — siram jika di bawah 40%
String wateringMode = "manual"; // "manual" atau "auto" — default manual
bool pumpAutoActive = false; // Menandakan apakah pompa dinyalakan oleh sistem otomatis
bool pumpState = false; // Status pompa (di-track lewat software)

// ─────────────────────────────────────────────────────────
// WiFi Setup
// ─────────────────────────────────────────────────────────
void setupWifi() {
  Serial.println();
  Serial.print("Connecting to WiFi: ");
  Serial.println(WIFI_SSID);

  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  int attempt = 0;
  while (WiFi.status() != WL_CONNECTED && attempt < 40) {
    delay(500);
    Serial.print(".");
    attempt++;
  }

  if (WiFi.status() == WL_CONNECTED) {
    Serial.println();
    Serial.println("✅ WiFi Connected!");
    Serial.print("   IP Address: ");
    Serial.println(WiFi.localIP());
    Serial.print("   Signal (RSSI): ");
    Serial.print(WiFi.RSSI());
    Serial.println(" dBm");
  } else {
    Serial.println();
    Serial.println("❌ WiFi connection FAILED! Check SSID/Password.");
    Serial.println("   Restarting in 5 seconds...");
    delay(5000);
    ESP.restart();
  }
}

// ─────────────────────────────────────────────────────────
// Pompa Control Helpers
// ─────────────────────────────────────────────────────────
void pumpOn(const char *reason = "manual") {
  digitalWrite(RELAY_PIN, HIGH); // HIGH = relay aktif = pompa ON
  pumpState = true;
  Serial.printf("💧 Pump ON (%s)\n", reason);
  mqtt.publish(TOPIC_PUMP_CMD, "ON", false);
}

void pumpOff(const char *reason = "manual") {
  digitalWrite(RELAY_PIN, LOW); // LOW = relay tidak aktif = pompa OFF
  pumpState = false;
  pumpTimedActive = false;
  lastPumpOffTime = millis(); // Catat waktu pompa mati untuk cooldown
  Serial.printf("⏹️  Pump OFF (%s)\n", reason);
  // Beritahu web bahwa pompa sudah mati
  mqtt.publish(TOPIC_PUMP_CMD, "OFF", false);
}

bool isPumpOn() { return pumpState; }

// ─────────────────────────────────────────────────────────
// MQTT Message Callback
// ─────────────────────────────────────────────────────────
void mqttCallback(char *topic, byte *payload, unsigned int length) {
  // Salin payload ke string
  String message;
  message.reserve(length);
  for (unsigned int i = 0; i < length; i++) {
    message += (char)payload[i];
  }
  message.trim();

  Serial.printf("📨 MQTT [%s]: %s\n", topic, message.c_str());

  // ── Kontrol pompa manual (ON/OFF) ────────────────────
  // Guard: cek state dulu agar tidak terjadi feedback loop
  // (ESP32 subscribe & publish ke topic yang sama)
  if (String(topic) == TOPIC_PUMP_CMD) {
    if (message == "ON" && !isPumpOn()) {
      pumpOn("web-manual");
    } else if (message == "OFF" && isPumpOn()) {
      pumpOff("web-manual");
      pumpAutoActive = false; // Reset status auto jika dimatikan manual
    }
  }

  // ── Pompa timed (durasi dalam detik) ─────────────────
  else if (String(topic) == TOPIC_PUMP_TIMED) {
    int seconds = message.toInt();
    if (seconds >= 5 && seconds <= 600) {
      pumpOn("web-timed");
      pumpStopTime = millis() + ((unsigned long)seconds * 1000UL);
      pumpTimedActive = true;
      Serial.printf("⏱️  Timed pump: %d seconds\n", seconds);
    } else {
      Serial.printf("⚠️  Invalid pump duration: %d (valid: 5-600)\n",
                    seconds);
    }
  }

  // ── Update soil moisture threshold ───────────────────
  else if (String(topic) == TOPIC_THRESHOLD) {
    float val = message.toFloat();
    if (val >= 5.0 && val <= 95.0) {
      soilThreshold = val;
      Serial.printf("⚙️  Threshold updated: %.1f%%\n", soilThreshold);
    }
  }

  // ── Update watering mode (auto/manual) ──────────────
  else if (String(topic) == TOPIC_WATERING_MODE) {
    if (message == "auto" || message == "manual") {
      wateringMode = message;
      Serial.printf("⚙️  Watering mode updated: %s\n",
                    wateringMode.c_str());
      // Jika mode diubah ke manual saat pompa otomatis menyala, matikan pompa
      if (wateringMode == "manual" && pumpAutoActive) {
        pumpOff("auto-disabled");
        pumpAutoActive = false;
      } else if (wateringMode == "auto") {
        // Lakukan pengecekan sensor dan pemicu penyiraman otomatis segera
        checkSoilAndAutoWater();
      }
    } else {
      Serial.printf("⚠️  Invalid watering mode: %s (valid: auto/manual)\n",
                    message.c_str());
    }
  }

  // ── Schedule sync dari web ────────────────────────────
  else if (String(topic) == TOPIC_SCHEDULE) {
    // Contoh parsing JSON jadwal untuk implementasi lanjutan (dengan RTC)
    // Format:
    // {"schedules":[{"time":"06:00","duration":5,"days":["Mon"],"enabled":true}]}
    Serial.println("📅 Schedule sync received from web");
    // TODO: Simpan ke EEPROM/Preferences dan implementasikan RTC scheduler
    // Untuk sekarang hanya log
  }
}

// ─────────────────────────────────────────────────────────
// MQTT Connect & Subscribe
// ─────────────────────────────────────────────────────────
void mqttConnect() {
  int retries = 0;
  while (!mqtt.connected() && retries < 5) {
    Serial.printf("Connecting to MQTT [%s:%d]... ", MQTT_HOST, MQTT_PORT);

    // Last Will & Testament: kirim "offline" jika ESP32 terputus tiba-tiba
    bool connected = mqtt.connect(MQTT_CLIENT, MQTT_USER, MQTT_PASS,
                                  TOPIC_STATUS, // LWT topic
                                  1,            // LWT QoS
                                  true,         // LWT retain
                                  "offline"     // LWT payload
    );

    if (connected) {
      Serial.println("✅ Connected!");

      // Subscribe ke semua topic perintah dari web
      mqtt.subscribe(TOPIC_PUMP_CMD, 1);
      mqtt.subscribe(TOPIC_PUMP_TIMED, 1);
      mqtt.subscribe(TOPIC_SCHEDULE, 1);
      mqtt.subscribe(TOPIC_THRESHOLD, 1);
      mqtt.subscribe(TOPIC_WATERING_MODE, 1);

      // Publish status online (retain = true agar web tahu langsung saat
      // connect)
      mqtt.publish(TOPIC_STATUS, "online", true);
      Serial.println("📡 Subscribed to all control topics");
      return;
    }

    Serial.printf("❌ Failed (rc=%d). Retry %d/5 in 5s...\n", mqtt.state(),
                  retries + 1);
    retries++;
    delay(5000);
  }

  if (!mqtt.connected()) {
    Serial.println("❌ MQTT connection failed after 5 retries. Restarting...");
    delay(3000);
    ESP.restart();
  }
}

// ─────────────────────────────────────────────────────────
// Baca Sensor Tanah & Kontrol Auto Watering (Respons Cepat)
// ─────────────────────────────────────────────────────────
void checkSoilAndAutoWater() {
  int rawSoil = analogRead(SOIL_PIN);
  
  // Kalibrasi piecewise: DRY(4095)→0%, THRESHOLD(2374)→40%, WET(1500)→100%
  float soilMoisture;
  if (rawSoil >= AUTO_WATER_ADC_THRESHOLD) {
    long mapped = map((long)rawSoil, SOIL_DRY_VALUE, AUTO_WATER_ADC_THRESHOLD, 0, 40);
    soilMoisture = (float)constrain(mapped, 0L, 40L);
  } else {
    long mapped = map((long)rawSoil, AUTO_WATER_ADC_THRESHOLD, SOIL_WET_VALUE, 40, 100);
    soilMoisture = (float)constrain(mapped, 40L, 100L);
  }

  // ── Auto Watering (hanya aktif jika mode "auto") ──────────
  if (wateringMode == "auto") {
    bool cooldownOk = (lastPumpOffTime == 0 || millis() - lastPumpOffTime >= AUTO_WATER_COOLDOWN_MS);
    
    // Pemicu ON: jika tanah kering (moisture < 40%), pompa mati, tidak ada timer manual, dan cooldown selesai
    if (soilMoisture < 40.0 && !pumpTimedActive && !isPumpOn() && cooldownOk) {
      Serial.printf("🌱 Auto watering ON! Soil moisture %.1f%% < 40.0%%\n", soilMoisture);
      pumpOn("auto-threshold");
      pumpAutoActive = true;
      
      // Publish update sensor tanah segera ke MQTT agar web langsung sinkron
      char buf[16];
      snprintf(buf, sizeof(buf), "%.1f", soilMoisture);
      mqtt.publish(TOPIC_SOIL, buf, false);
    } 
    // Pemicu OFF: jika tanah sudah basah (moisture >= 40%) dan pompa dinyalakan oleh mode auto
    else if (soilMoisture >= 40.0 && isPumpOn() && pumpAutoActive) {
      Serial.printf("🌱 Auto watering OFF! Soil moisture %.1f%% >= 40.0%%\n", soilMoisture);
      pumpOff("auto-complete");
      pumpAutoActive = false;
      
      // Publish update sensor tanah segera ke MQTT agar web langsung sinkron
      char buf[16];
      snprintf(buf, sizeof(buf), "%.1f", soilMoisture);
      mqtt.publish(TOPIC_SOIL, buf, false);
    }
    // Log cooldown jika tanah masih kering tapi dalam masa cooldown (dibatasi biar tidak spam)
    else if (soilMoisture < 40.0 && !isPumpOn() && !cooldownOk) {
      static unsigned long lastLogTime = 0;
      if (millis() - lastLogTime >= 5000) {
        lastLogTime = millis();
        unsigned long remaining = (AUTO_WATER_COOLDOWN_MS - (millis() - lastPumpOffTime)) / 1000;
        Serial.printf("⏳ Soil dry (%.1f%%) tapi cooldown aktif (%lu detik lagi)\n", soilMoisture, remaining);
      }
    }
  }
}

// ─────────────────────────────────────────────────────────
// Baca Sensor & Publish ke MQTT (Periodik)
// ─────────────────────────────────────────────────────────
void publishSensorData() {
  // ── DHT22: Suhu & Kelembapan Udara ───────────────────
  float temperature = dht.readTemperature();
  float humidity = dht.readHumidity();

  if (isnan(temperature) || isnan(humidity)) {
    Serial.println("⚠️  DHT22 read failed! Check wiring (GPIO4).");
    return;
  }

  // ── Soil Sensor: ADC → Persentase ────────────────────
  int rawSoil = analogRead(SOIL_PIN);
  float soilMoisture;
  if (rawSoil >= AUTO_WATER_ADC_THRESHOLD) {
    long mapped = map((long)rawSoil, SOIL_DRY_VALUE, AUTO_WATER_ADC_THRESHOLD, 0, 40);
    soilMoisture = (float)constrain(mapped, 0L, 40L);
  } else {
    long mapped = map((long)rawSoil, AUTO_WATER_ADC_THRESHOLD, SOIL_WET_VALUE, 40, 100);
    soilMoisture = (float)constrain(mapped, 40L, 100L);
  }

  // ── Publish semua data sensor ─────────────────────────
  char buf[16];

  snprintf(buf, sizeof(buf), "%.1f", temperature);
  mqtt.publish(TOPIC_TEMP, buf, false);

  snprintf(buf, sizeof(buf), "%.1f", humidity);
  mqtt.publish(TOPIC_HUM, buf, false);

  snprintf(buf, sizeof(buf), "%.1f", soilMoisture);
  mqtt.publish(TOPIC_SOIL, buf, false);

  // Heartbeat (retain=true agar web tahu device masih online)
  mqtt.publish(TOPIC_STATUS, "online", true);

  Serial.printf("📊 Temp: %.1f°C | Hum: %.1f%% | Soil: %.1f%% (ADC raw: %d)\n",
                temperature, humidity, soilMoisture, rawSoil);
}

// ─────────────────────────────────────────────────────────
// Setup
// ─────────────────────────────────────────────────────────
void setup() {
  Serial.begin(115200);
  delay(100);

  Serial.println("\n===========================================");
  Serial.println("  🌿 E-Plantary ESP32 v1.0 Starting...");
  Serial.println("===========================================");

  // ── Pin initialization ────────────────────────────────
  pinMode(RELAY_PIN, OUTPUT);
  digitalWrite(RELAY_PIN, LOW); // Pastikan pompa MATI saat boot
  pumpState = false;
  pinMode(SOIL_PIN, INPUT);

  // ── DHT22 ─────────────────────────────────────────────
  dht.begin();
  Serial.println("✅ DHT22 initialized (GPIO4)");
  delay(2000); // DHT22 butuh 2 detik warm-up setelah power-on

  // ── WiFi ──────────────────────────────────────────────
  setupWifi();

  // ── MQTT Setup ────────────────────────────────────────
  // Skip TLS certificate verification (untuk development)
  // Untuk production, gunakan: wifiClient.setCACert(root_ca);
  wifiClient.setInsecure();

  mqtt.setServer(MQTT_HOST, MQTT_PORT);
  mqtt.setCallback(mqttCallback);
  mqtt.setKeepAlive(60);
  mqtt.setBufferSize(
      1024); // Butuh buffer lebih besar untuk payload JSON jadwal

  mqttConnect();

  Serial.println("===========================================");
  Serial.println("  ✅ System Ready! Publishing sensor data...");
  Serial.println("===========================================\n");
}

// ─────────────────────────────────────────────────────────
// Loop
// ─────────────────────────────────────────────────────────
void loop() {
  // ── Pastikan MQTT tetap terhubung ─────────────────────
  if (!mqtt.connected()) {
    Serial.println("⚠️  MQTT disconnected, reconnecting...");
    pumpOff(
        "mqtt-disconnect-safety"); // Safety: matikan pompa jika koneksi putus
    mqttConnect();
  }
  mqtt.loop();

  // ── Cek apakah pompa timed sudah habis waktunya ──────
  if (pumpTimedActive && millis() >= pumpStopTime) {
    pumpOff("timed-complete");
  }

  // ── Cek sensor tanah dan auto watering dengan respon cepat ──
  if (millis() - lastSoilCheck >= 200) {
    lastSoilCheck = millis();
    checkSoilAndAutoWater();
  }

  // ── Publish sensor data secara periodik ──────────────
  if (millis() - lastSensorSend >= SENSOR_INTERVAL_MS) {
    lastSensorSend = millis();
    publishSensorData();
  }
}
