# Alur Sistem Smart Toilet Dashboard - Presentasi

## 🎯 Alur Kerja Singkat (Mudah Dipahami)

### **Bagaimana Data Mengalir dari Sensor ke Dashboard?**

```
┌─────────────────┐
│  SENSOR ESP32   │  ← Di dalam toilet (sensor pintu, suhu, bau)
│   (Hardware)    │
└────────┬────────┘
         │ Baca data setiap 5 detik
         │ (Berapa orang masuk/keluar, suhu, kelembaban, bau)
         │
         ▼
┌─────────────────┐
│   INTERNET      │  ← Kirim data ke cloud via WiFi
│   (WiFi)        │
└────────┬────────┘
         │
         ▼
┌──────────────────────┐
│  CLOUD DATABASE      │  ← Menyimpan data (Supabase)
│  (Supabase)          │  ← Data tersimpan di server aman
└────────┬─────────────┘
         │ Terus kirim ke...
         │
         ▼
┌──────────────────────┐
│  WEBSITE DASHBOARD   │  ← Tampilan real-time di komputer/hp
│  (Browser)           │  ← Admin lihat langsung
└──────────────────────┘
```

---

## 📊 Apa Saja Yang Dipantau?

### **1. Status Ruangan**
```
✓ TERISI / KOSONG
  → Sensor pintu mendeteksi ada orang atau tidak
```

### **2. Jumlah Pengunjung**
```
✓ Hitungan otomatis
  → Berapa orang masuk dalam 1 jam
  → Data per hari / minggu / bulan
```

### **3. Suhu Ruangan**
```
✓ Sensor terukur otomatis
  → Range normal: 25-30°C
  → Grafik real-time
```

### **4. Kelembaban Udara**
```
✓ Sensor terukur otomatis
  → Range normal: 40-60%
  → Progress bar (hijau = bagus, orange = tinggi, biru = rendah)
```

### **5. Kualitas Udara (Bau/Ammonia)**
```
✓ Sensor gas MQ-135
  → 0-20 PPM: Udara Segar ✅
  → 20-50 PPM: Hati-hati ⚠️
  → >50 PPM: Berbahaya 🔴
```

### **6. Indeks Kebersihan (Kombinasi semua sensor)**
```
✓ Rumus: 60% Gas + 40% Kelembaban
  → Jika < 60% → ALERT "KAMAR MANDI PERLU DIBERSIHKAN"
  → Lingkaran berputar dari hijau → kuning → merah
```

---

## 🔔 Kapan Alert Muncul?

```
Skenario 1: Bau Menyengat
  → Ammonia tinggi (>50 PPM)
  → Alert: "Kualitas udara buruk, perlu ventilasi"

Skenario 2: Kelembaban Berlebihan
  → Kelembaban >70% (terlalu lembab)
  → Alert: "Kelembaban tinggi, buka jendela"

Skenario 3: Kombinasi = Kebersihan Rendah
  → Bau + lembab + suhu tinggi
  → Alert: "KAMAR MANDI PERLU DIBERSIHKAN" 🔴
  → Admin bisa klik "Tandai Sudah Dibersihkan" → Score reset
```

---

## 📝 Activity Log (Riwayat Kejadian)

### **Otomatis Tercatat:**
```
✓ Jam berapa ada orang masuk
✓ Jam berapa ada orang keluar
✓ Kapan alert kebersihan muncul
✓ Kapan admin tandai sudah dibersihkan
✓ Total kejadian dalam 1 hari
```

### **Filter untuk Lihat:**
```
1. SEMUA → Lihat semua kejadian
2. MASUK/KELUAR → Hanya lihat orang masuk keluar
3. ALERT → Hanya lihat waktu alert muncul
4. SANITASI → Hanya lihat waktu dibersihkan
```

---

## 📈 Grafik Foot Traffic (Pengunjung)

### **Mode 1: Harian (Hari Ini)**
```
Per jam (dari jam 00:00 sampai jam 23:00)
Tinggi bar = jumlah orang masuk per jam itu
```

### **Mode 2: Mingguan (7 Hari Terakhir)**
```
Per hari (Senin, Selasa, ... Minggu)
Tinggi bar = total orang masuk per hari
```

### **Mode 3: Bulanan (30 Hari Terakhir)**
```
Per tanggal (1, 2, 3, ... 30)
Tinggi bar = total orang masuk per tanggal
```

---

## ⏱️ Berapa Lama Data Muncul di Dashboard?

```
ESP32 baca sensor → 50 milidetik
                    ↓
Kirim ke internet → 500 milidetik
                    ↓
Data disimpan → 200 milidetik
                    ↓
Dashboard update → 100 milidetik
                    ────────────────
         TOTAL = ~1-2 DETIK ✅
         
↳ Artinya: Hampir instan! Real-time!
```

---

## 🎮 Fitur Admin

```
1. LIHAT DATA REAL-TIME
   → Buka website, langsung lihat status toilet sekarang

2. FILTER ACTIVITY LOG
   → Cari kejadian spesifik (entry, exit, alert, sanitasi)

3. TANDAI SUDAH DIBERSIHKAN
   → Klik tombol → Score kebersihan reset ke 99%

4. RESET SEMUA LOG
   → Hapus seluruh riwayat (untuk awal bulan/semester baru)

5. AUTO-ALERT
   → Sistem otomatis alert jika kebersihan < 60%
   → Tidak perlu manual check setiap saat
```

---

## 🔐 Keamanan Data

```
✓ Sensor data tersimpan di cloud (Supabase)
✓ Hanya admin yang bisa lihat & edit
✓ Semua komunikasi via WiFi terenkripsi
✓ Jika internet mati → Sistem fallback polling setiap 5 detik
```

---

## 📱 Hardware Yang Digunakan

```
1. ESP32 Microcontroller
   └─ Prosesor kecil yang baca sensor

2. Sensor Pintu (Optical)
   └─ Deteksi ada orang masuk/keluar

3. Sensor Suhu & Kelembaban (DHT22)
   └─ Ukur suhu dan kelembaban

4. Sensor Gas (MQ-135)
   └─ Deteksi bau/ammonia

5. WiFi Connection
   └─ Kirim data ke cloud
```

---

## 📲 Dashboard Display

### **Bagian Atas: Overview (5 Card)**
```
1. Status Okupansi (Terisi/Kosong)
2. Total Kunjungan (Berapa orang hari ini)
3. Suhu Bilik (Derajat Celsius + grafik)
4. Kelembaban Udara (Persen RH + progress bar)
5. Status Bau (PPM Ammonia)
```

### **Bagian Tengah: Indeks Kebersihan**
```
├─ Circular gauge (0-100%)
├─ Label: "Sangat Bersih" / "Bersih" / "Perlu Dibersihkan"
├─ Tombol: "Tandai Telah Dibersihkan"
└─ Breakdown: Gas Quality + Humidity + Ammonia Level
```

### **Bagian Bawah: 2 Card Besar**
```
1. Kualitas Udara
   └─ Bar slider dengan indicator real-time

2. Activity Log
   └─ Riwayat kejadian + 4 filter + tombol reset
```

### **Bagian Kanan: Foot Traffic**
```
└─ Grafik batang per jam/hari/bulan
  └─ Klik filter untuk ganti view
```

---

## 🚀 Kesimpulan: Alur Paling Sederhana

```
1. Sensor ESP32 baca data toilet (5 detik sekali)
2. Data langsung dikirim ke cloud via WiFi
3. Dashboard auto-update menampilkan data terbaru
4. Jika sensor mendeteksi bersih (OK) → Hijau ✅
5. Jika sensor mendeteksi perlu dibersihkan → Merah 🔴
6. Admin klik "Tandai Sudah Dibersihkan" → Score reset
7. Semua kejadian tercatat di Activity Log
8. Admin bisa lihat statistik kunjungan per jam/hari/bulan
```

---

## 📊 Contoh Skenario Harian

```
09:00 - Orang pertama masuk
         → Status: TERISI
         → Visitor Count: 1
         → Alert: OFF (kebersihan masih baik)
         → Log entry: "Pengunjung masuk"

12:00 - Orang keluar
         → Status: KOSONG
         → Kelembaban naik (dari uap)
         → Ammonia tinggi (dari penggunaan)
         → Alert ON: 🔴 "KAMAR MANDI PERLU DIBERSIHKAN"
         → Cleanliness Score: 45%
         → Log entry: "Alert kebersihan < 60%"

12:05 - Admin membuka website
         → Lihat alert merah
         → Klik "Tandai Telah Dibersihkan"
         → Score langsung reset ke 99%
         → Alert hilang (menjadi hijau)
         → Log entry: "Sanitasi tercatat"

13:00 - Orang kedua masuk
         → Status: TERISI
         → Semua sensor masih normal
         → Log entry: "Pengunjung masuk"
```

---

## ✅ Keuntungan Sistem Ini

```
✓ REAL-TIME: Lihat kondisi toilet langsung (1-2 detik)
✓ AUTO-ALERT: Tahu langsung kalau perlu dibersihkan
✓ HISTORY: Lihat statistik pengunjung & alert history
✓ FILTER: Cari kejadian spesifik dengan mudah
✓ MOBILE-FRIENDLY: Bisa akses dari hp di mana saja
✓ COST-EFFECTIVE: Tidak perlu manusia jaga toilet
✓ DATA-DRIVEN: Keputusan berdasarkan data, bukan asumsi
```

