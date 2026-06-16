# SINAR Dashboard (Sistem Informasi Bhabinkamtibmas Andalan Rakyat)
### Dashboard Manajemen Pimpinan - Polda Jawa Tengah

Dashboard web khusus pimpinan Polda Jawa Tengah ini dibangun menggunakan teknologi modern untuk memonitor kinerja Bhabinkamtibmas dan merespons keluhan warga secara real-time.

---

## 🚀 Fitur Utama
1. **Peta Heatmap Real-Time (Leaflet & OpenStreetMap):** Menampilkan konsentrasi sebaran aduan warga per desa/kecamatan dengan filter waktu dan kategori yang reaktif.
2. **KPI Card & Gap Analysis:** Menghitung jumlah laporan baru, respons rate petugas, mengidentifikasi wilayah dengan laporan terbengkalai tertinggi, serta rasio keaktifan anggota Bhabin.
3. **Panel Kinerja Anggota:** Peringkat keaktifan Bhabinkamtibmas berdasarkan jumlah logbook harian (aktif jika minimal 5 logbook/hari) dan rating warga.
4. **Tracking Status Laporan:** Tabel alur pemrosesan laporan warga (`Masuk` -> `Diproses` -> `Ditindaklanjuti` -> `Selesai`) dilengkapi detail audit log, GPS, dan lampiran foto.
5. **Alert Eskalasi Otomatis:** Sistem peringatan dini (eskalasi komando) jika laporan melewati batas SLA respons sesuai kategori tingkat kedaruratan (Darurat, Konflik, Informasi).
6. **Laporan Agregat (Ekspor PDF & Excel):** Rekapitulasi otomatis kinerja per wilayah dan kategori yang bisa diekspor langsung ke spreadsheet Excel (.xlsx) dan dokumen cetak (.pdf).
7. **Analisis Tren Spikes:** Grafik visual (Line Chart) untuk 7 hari dan 30 hari terakhir dengan deteksi otomatis jika ada kategori kasus yang melonjak naik secara abnormal (>30%).
8. **RBAC (Role-Based Access Control):** Simulasi otorisasi bertingkat (Polda Jateng, Polres, dan Polsek) untuk menguji isolasi data sesuai kewenangan daerah.

---

## 🔒 Kepatuhan UU PDP No. 27/2022 & Perpres SPBE No. 95/2018
Sistem ini dirancang dengan standar kepatuhan tinggi:
- **Audit Logging Terpusat (SPBE):** Setiap tindakan akses halaman, perubahan status laporan, dan login dicatat secara transparan di konsol pengawas (buka Developer Console / Inspect Element `F12` untuk melihat audit log langsung).
- **Pelindungan Data Pribadi (UU PDP):** Enkripsi virtual AES-256 saat data transit, pembatasan akses data warga (nomor HP & detail) berdasarkan otorisasi role, serta masking/penyamaran data sensitif warga.

---

## 🛠️ Langkah Menjalankan Aplikasi
Masuk ke direktori `sinar-dashboard`, install dependencies, lalu jalankan development server:

```bash
# Masuk ke folder proyek
cd sinar-dashboard

# Install dependensi
npm install

# Jalankan server lokal
npm run dev
```

Aplikasi akan berjalan di alamat **`http://localhost:3000`**.

---

## 🧪 Cara Menguji Dashboard
1. **Autentikasi & RBAC:** Pada halaman Login, pilih role yang diinginkan (Polda untuk melihat semua Polres, Polres Semarang untuk isolasi data Semarang saja, atau Polsek Banyumanik untuk isolasi tingkat kelurahan). Username akan terisi otomatis. Klik **Masuk ke Dashboard**.
2. **Simulasi Laporan Baru & Auto-Eskalasi:** Klik tombol **"Simulasi Laporan Baru"** di pojok kanan atas. Buat laporan Darurat baru. Sistem secara otomatis menjalankan pemantau (polling 15s) untuk menghitung selang waktu sejak aduan dibuat. Laporan yang melebihi batas waktu tanggap akan muncul di panel merah sebelah kanan **"Eskalasi Alur Komando"** untuk tindakan cepat pimpinan.
3. **Ekspor Data:** Buka menu **Laporan Agregat**, ubah filter periode, lalu klik tombol **Ekspor ke Excel** atau **Ekspor ke PDF** untuk mengunduh dokumen instan.
