# Rumus Indeks Kebersihan & Hasil Card Dashboard

## 📊 Komponen Kebersihan

Dashboard mengukur kebersihan dari **3 komponen utama**:

```
1. Kualitas Gas (Ammonia PPM)     → 60% bobot
2. Kelembaban Udara (RH%)         → 40% bobot
3. (Suhu hanya informasi, bukan penilaian)
```

---

## 🧮 RUMUS DETAIL

### **1️⃣ GAS SCORE (dari Ammonia PPM)**

```
Raw Ammonia = Pembacaan sensor MQ-135 (dalam PPM)

Formula:
Gas Score = MAX(0, 100 - (Ammonia PPM × 2))

Minimum: 0% (jika PPM ≥ 50)
Maximum: 100% (jika PPM = 0)

Penjelasan: 
  - Setiap 1 PPM ammonia = -2% score
  - Jika 0 PPM → 100% (sempurna)
  - Jika 25 PPM → 50% (sedang)
  - Jika 50 PPM → 0% (sangat buruk)
```

#### **Contoh Perhitungan Gas Score:**

| PPM | Rumus | Gas Score |
|-----|-------|-----------|
| 0.02 | 100 - (0.02 × 2) | **99.96%** ✅ Sempurna |
| 5 | 100 - (5 × 2) | **90%** ✅ Bagus |
| 10 | 100 - (10 × 2) | **80%** ✅ Cukup |
| 20 | 100 - (20 × 2) | **60%** ⚠️ Mulai bau |
| 25 | 100 - (25 × 2) | **50%** ⚠️ Terasa bau |
| 50 | 100 - (50 × 2) | **0%** 🔴 Sangat bau |

---

### **2️⃣ HUMIDITY SCORE (dari Kelembaban %)**

```
Raw Humidity = Pembacaan sensor DHT22 (dalam %)

Kondisi Ideal: 40% - 60% RH

Formula Bertingkat:

✓ JIKA humidity antara 40-60%
  Humidity Score = 100% (SEMPURNA)

✓ JIKA humidity 60-70% (sedikit tinggi)
  Humidity Score = MAX(0, 100 - ((humidity - 60) × 2))
  Penjelasan: -2% per setiap 1% di atas 60%

✓ JIKA humidity 30-40% (sedikit rendah)
  Humidity Score = MAX(0, 100 - ((40 - humidity) × 2))
  Penjelasan: -2% per setiap 1% di bawah 40%

✓ JIKA humidity ekstrem (<30% atau >70%)
  Humidity Score = MAX(0, 100 - (|humidity - 50| × 3))
  Penjelasan: Heavy penalty -3% per perbedaan dari 50%
```

#### **Contoh Perhitungan Humidity Score:**

| Humidity | Rumus | Humidity Score | Status |
|----------|-------|-----------------|--------|
| 30% | Ekstrem | 100 - (|30-50|×3) = 40% | 🔵 Rendah |
| 35% | Rendah | 100 - ((40-35)×2) = 90% | 🔵 Rendah |
| 40% | IDEAL | 100% | ✅ Optimal |
| 50% | IDEAL | 100% | ✅ Optimal |
| 60% | IDEAL | 100% | ✅ Optimal |
| 65% | Tinggi | 100 - ((65-60)×2) = 90% | 🟠 Tinggi |
| 73.6% | Tinggi | 100 - ((73.6-60)×2) = 72.8% | 🟠 Tinggi |
| 80% | Ekstrem | 100 - (\|80-50\|×3) = 10% | 🔴 Berbahaya |

---

### **3️⃣ CLEANLINESS SCORE (Kombinasi Final)**

```
Rumus Akhir:

Cleanliness Score = (Gas Score × 0.60) + (Humidity Score × 0.40)

Langkah:
1. Hitung Gas Score dari PPM
2. Hitung Humidity Score dari % RH
3. Beri bobot: Gas 60%, Humidity 40%
4. Jumlahkan → Dapatkan Cleanliness Score (0-100%)
5. Round (pembulatan) ke integer terdekat
```

---

## 📈 CONTOH REAL DARI DASHBOARD

### **SKENARIO 1: Kondisi Bagus (Baru dibersihkan)**

```
Input Sensor:
├─ Ammonia PPM: 0.02 (sangat rendah, bersih)
├─ Humidity: 50% (ideal, di tengah range)
└─ Temperature: 26°C (normal)

Perhitungan:

Step 1: Gas Score
  = 100 - (0.02 × 2)
  = 100 - 0.04
  = 99.96% ≈ 100%

Step 2: Humidity Score
  = 100% (karena 40 ≤ 50 ≤ 60)

Step 3: Cleanliness Score
  = (100 × 0.60) + (100 × 0.40)
  = 60 + 40
  = 100%

RESULT: ✅ SANGAT BERSIH (100%)
```

### **Dashboard Display:**
```
┌─────────────────────────────────┐
│   Indeks Kebersihan             │
│                                 │
│         100%                    │
│   SANGAT BERSIH                 │
│   ──────●────────  (gauge hijau)|
│                                 │
│ Kualitas Gas: 100% Optimal      │
│ Kelembaban: 100% Optimal        │
│ Ammonia Level: 0.02 PPM         │
│                                 │
│ [Tombol: Tersanitasi Sempurna]  │
└─────────────────────────────────┘
```

---

### **SKENARIO 2: Kondisi Sedang (Mulai perlu dibersihkan)**

```
Input Sensor:
├─ Ammonia PPM: 20 (mulai terasa bau)
├─ Humidity: 73.6% (sedikit lembab)
└─ Temperature: 32°C (panas)

Perhitungan:

Step 1: Gas Score
  = 100 - (20 × 2)
  = 100 - 40
  = 60%

Step 2: Humidity Score
  = Humidity > 60, jadi:
  = 100 - ((73.6 - 60) × 2)
  = 100 - (13.6 × 2)
  = 100 - 27.2
  = 72.8%

Step 3: Cleanliness Score
  = (60 × 0.60) + (72.8 × 0.40)
  = 36 + 29.12
  = 65.12% ≈ 65%

RESULT: ⚠️ BERSIH (65%)
  → Belum trigger alert (threshold 60%)
  → Tapi sudah mulai menurun
```

### **Dashboard Display:**
```
┌─────────────────────────────────┐
│   Indeks Kebersihan             │
│                                 │
│         65%                     │
│   BERSIH                        │
│   ──────●──────  (gauge kuning) │
│                                 │
│ Kualitas Gas: 60% Optimal       │
│ Kelembaban: 73% Tinggi          │
│ Ammonia Level: 20 PPM           │
│                                 │
│ [Tombol: Tandai Dibersihkan]    │
└─────────────────────────────────┘
```

---

### **SKENARIO 3: Kondisi Buruk (ALERT!)**

```
Input Sensor:
├─ Ammonia PPM: 35 (sangat bau)
├─ Humidity: 85% (sangat lembab)
└─ Temperature: 35°C (sangat panas)

Perhitungan:

Step 1: Gas Score
  = 100 - (35 × 2)
  = 100 - 70
  = 30%

Step 2: Humidity Score
  = Humidity > 70 (ekstrem), jadi:
  = 100 - (|85 - 50| × 3)
  = 100 - (35 × 3)
  = 100 - 105
  = MAX(0, -5) = 0% ❌

Step 3: Cleanliness Score
  = (30 × 0.60) + (0 × 0.40)
  = 18 + 0
  = 18%

RESULT: 🔴 PERLU DIBERSIHKAN (18%)
  → ALERT TRIGGERED!
  → Sistem langsung notifikasi admin
  → Lingkaran berubah merah
```

### **Dashboard Display:**
```
┌──────────────────────────────────┐
│   Indeks Kebersihan              │
│                                  │
│         18%                      │
│   PERLU DIBERSIHKAN              │
│   ━━━●━━━━━━━━  (gauge MERAH)   │
│   ⚠️  ALERT TRIGGERED            │
│                                  │
│ Kualitas Gas: 30% Optimal        │
│ Kelembaban: 0% (Extreme!)        │
│ Ammonia Level: 35 PPM 🔴         │
│                                  │
│ ⚠️ KABAR BURUK:                  │
│    "KAMAR MANDI PERLU DIBERSIHKAN"│
│    Score: 18% < 60% threshold    │
│                                  │
│ [Tombol: Tandai Dibersihkan]     │
└──────────────────────────────────┘

[NOTIFIKASI]: 🔴 ALERT KEBERSIHAN
"Cleanliness turun ke 18%. 
Kamar mandi perlu dibersihkan!"
```

---

## 🎯 THRESHOLD & KATEGORI

```
Score Range    | Label              | Color  | Action
─────────────────────────────────────────────────────
80% - 100%    | SANGAT BERSIH      | 🟢     | ✅ OK
60% - 79%     | BERSIH             | 🟡     | ⚠️ Monitor
0% - 59%      | PERLU DIBERSIHKAN  | 🔴     | 🔔 ALERT!
```

---

## 📋 CARD-BY-CARD BREAKDOWN

### **CARD 1: Status Okupansi**
```
Input: occupied (true/false dari sensor pintu)

Rumus: Langsung dari sensor
  Jika occupied = true  → "TERISI" (orang ada)
  Jika occupied = false → "KOSONG" (tidak ada orang)

Display:
├─ Icon: 🚪 "meeting_room" atau 🚪 "door_open"
├─ Text: "TERISI" atau "KOSONG"
├─ Color: 🟠 (occupied) atau 🔵 (kosong)
└─ Sync: Realtime dengan sensor pintu
```

---

### **CARD 2: Total Kunjungan (Hari Ini)**
```
Input: visitor_count dari sensor

Rumus: Hitung setiap 1 orang keluar
  visitor_count++ (increment saat exit detected)

Display:
├─ Number: "24 Tamu hari ini"
├─ Timing: "Tercatat sejak 06:00 WIB"
├─ Change: "+12% vs Kemarin" (jika ada perbandingan)
└─ Update: Real-time setiap kali ada exit
```

---

### **CARD 3: Suhu Bilik**
```
Input: temperature (°C dari DHT22)

Rumus: Langsung dari sensor
  Display = temperature °C

Range Normal: 25-30°C

Sparkline Chart:
├─ SVG path dinamis berdasarkan suhu
├─ Posisi line mengikuti nilai real-time
└─ Label: "{temp-2}° - {temp+2}°"

Display:
├─ Number: "32.1°C"
├─ Status: "Kondisi Sejuk & Nyaman" atau "Terlalu Panas"
├─ Sparkline: Grafik animasi (500ms transition)
└─ Update: Real-time setiap 5 detik
```

---

### **CARD 4: Kelembaban Udara**
```
Input: humidity (% RH dari DHT22)

Rumus: Langsung dari sensor
  Display = humidity %

Range Ideal: 40% - 60%

Humidity Score (untuk cleanliness):
  ├─ 40-60% = 100% optimal (hijau)
  ├─ 60-70% = 100 - ((humidity - 60) × 2) (orange)
  ├─ 30-40% = 100 - ((40 - humidity) × 2) (biru)
  └─ ekstrem = 100 - (|humidity - 50| × 3) (merah)

Progress Bar:
├─ Width: {humidity}% (capped 100%)
├─ Color:
│  ├─ Hijau: jika 40 ≤ humidity ≤ 60
│  ├─ Orange: jika humidity > 60
│  └─ Biru: jika humidity < 40
├─ Label: "Optimal" / "Tinggi" / "Rendah"
└─ Animation: 500ms smooth transition

Display:
├─ Number: "73.6% RH"
├─ Status: "Rentang higienis (40% - 60%)"
├─ Progress Bar: Animasi perubahan warna
└─ Update: Real-time setiap 5 detik
```

---

### **CARD 5: Kualitas Udara (Ammonia PPM)**
```
Input: ammonia_ppm (PPM dari MQ-135)

Gas Score:
  = MAX(0, 100 - (ammonia_ppm × 2))

Range Kategori:
  ├─ 0-20 PPM: "Udara Segar" ✅ (hijau)
  ├─ 20-50 PPM: "Hati-hati" ⚠️ (kuning)
  └─ >50 PPM: "Berbahaya" 🔴 (merah)

Slider Bar:
├─ Position: (PPM / 100) × 100%
├─ Colors: Hijau (0-50 PPM) → Orange-Merah (50-100+ PPM)
├─ Indicator: Bergerak sesuai PPM real-time
└─ Animation: 500ms smooth slide

Display:
├─ Number: "0.02 PPM"
├─ Label: "Udara Segar" / "Hati-hati" / "Berbahaya"
├─ Status Icon: verified / warning / error
├─ Threshold: "Ambang batas kenyamanan < 50 PPM"
├─ Slider: Dynamic position & color
└─ Update: Real-time setiap 5 detik

Detail Box:
├─ Gas Quality: "100% Optimal"
├─ Ammonia: "0.02 PPM"
└─ Detection: "NH₃, CO₂, Sulfida"
```

---

### **CARD 6: Indeks Kebersihan (Main Gauge)**
```
Input:
├─ Ammonia PPM (untuk Gas Score)
├─ Humidity % (untuk Humidity Score)
└─ Kombinasi keduanya (untuk Cleanliness Score)

RUMUS LENGKAP:

Step 1: Gas Score = MAX(0, 100 - (PPM × 2))
Step 2: Humidity Score = [lihat rumus bertingkat di atas]
Step 3: Cleanliness = (Gas × 0.60) + (Humidity × 0.40)

Circular Gauge:
├─ SVG circle dengan stroke-dashoffset
├─ Offset = 251.2 - (251.2 × cleanliness / 100)
├─ Color: Green (>80%) → Yellow (60-80%) → Red (<60%)
├─ Animation: 500ms transition saat score berubah
└─ Center Text: "{score}% {STATUS}"

Status Label:
├─ ≥80%: "SANGAT BERSIH" (hijau)
├─ 60-79%: "BERSIH" (kuning)
└─ <60%: "PERLU DIBERSIHKAN" (merah)

Alert Trigger:
├─ JIKA score < 60% AND previous_score ≥ 60%
│  └─ 🔔 Alert muncul dengan notifikasi
├─ JIKA score ≥ 80% AND previous_score < 80%
│  └─ ✅ Alert hilang, score reset
└─ Tidak trigger ulang jika sudah dalam alert state

Detail Breakdown:
├─ Kualitas Gas: {gas_score}% Optimal
├─ Kelembaban: {humidity_score}% [Optimal/Tinggi/Rendah]
└─ Ammonia Level: {ppm} PPM

Action Button:
├─ Jika not_sanitized & score < 90%
│  └─ "Tandai Telah Dibersihkan" (enabled)
├─ Jika sanitized OR score ≥ 90%
│  └─ "Tersanitasi Sempurna" (disabled)
└─ Fungsi: Reset score ke 99%, log event

Display:
└─ Update: Real-time setiap 5 detik
```

---

## 🔄 Contoh Update Real-Time

### **Jam 09:00 (Baru dibersihkan)**
```
Sensor: 0.02 PPM, 50% humidity
Gas Score: 99%
Humidity Score: 100%
Cleanliness: 99% → "SANGAT BERSIH" ✅
Alert: OFF
Activity Log: "Sanitasi tercatat"
```

### **Jam 12:00 (Setelah banyak pengunjung)**
```
Sensor: 25 PPM, 73% humidity
Gas Score: 50%
Humidity Score: 72.8%
Cleanliness: 60% → "BERSIH" ⚠️
Alert: OFF (masih di threshold)
Activity Log: (tidak ada alert)
```

### **Jam 14:00 (Kondisi memburuk)**
```
Sensor: 30 PPM, 80% humidity
Gas Score: 40%
Humidity Score: 10%
Cleanliness: 28% → "PERLU DIBERSIHKAN" 🔴
Alert: ON 🔔
Activity Log: "Alert kebersihan < 60%"
Notification: "⚠️ ALERT KEBERSIHAN - Score turun ke 28%"
```

### **Jam 14:05 (Admin tandai dibersihkan)**
```
Sensor: Masih sama (belum aktual dibersihkan)
Cleanliness: 28% (tidak berubah dari sensor)
Admin Action: Klik "Tandai Telah Dibersihkan"
Cleanliness Score: Reset ke 99% 🟢
Alert: OFF
Activity Log: "Sanitasi tercatat"
isSanitized flag: true (hingga score turun lagi)
```

---

## ✅ SUMMARY: Rumus & Interpretasi

| Component | Formula | Min | Max | Ideal |
|-----------|---------|-----|-----|-------|
| **Gas Score** | 100 - (PPM × 2) | 0% | 100% | >90% |
| **Humidity Score** | Bertingkat sesuai range | 0% | 100% | 40-60% = 100% |
| **Cleanliness** | (Gas×0.60) + (Humid×0.40) | 0% | 100% | >80% |

**ALERT RULES:**
- Trigger: Score drops < 60% (from ≥60%)
- Dismiss: Score recovers ≥ 80% (from <80%)
- Manual Reset: Admin klik tombol (score → 99%)

