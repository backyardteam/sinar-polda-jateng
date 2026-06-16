export interface Bhabin {
  id: string;
  nama: string;
  pangkat: string;
  polres: string;
  polsek: string;
  desaBinaan: string;
  logbooksHariIni: number;
  laporanDitangani: number;
  rating: number;
  status: 'Aktif' | 'Pasif';
  noHp: string;
}

export interface Laporan {
  id: string;
  waktu: string; // ISO String
  pelapor: string;
  noHpPelapor: string;
  kategori: 'Darurat' | 'Keamanan/Konflik' | 'Pengaduan/Informasi';
  deskripsi: string;
  polres: string;
  polsek: string;
  desa: string;
  lat: number;
  lng: number;
  status: 'Masuk' | 'Diproses' | 'Ditindaklanjuti' | 'Selesai';
  waktuResponsMenit?: number; // Rata-rata waktu tanggap
  ratingWarga?: number;
  multimediaUrl?: string;
  logTindakLanjut?: { waktu: string; oleh: string; catatan: string }[];
}

export const initialBhabins: Bhabin[] = [
  {
    id: "BHAB-001",
    nama: "Aiptu Budi Santoso",
    pangkat: "Aiptu",
    polres: "Polres Semarang",
    polsek: "Polsek Banyumanik",
    desaBinaan: "Pudakpayung",
    logbooksHariIni: 7,
    laporanDitangani: 24,
    rating: 4.8,
    status: "Aktif",
    noHp: "081234567890"
  },
  {
    id: "BHAB-002",
    nama: "Aipda Joko Widodo",
    pangkat: "Aipda",
    polres: "Polres Semarang",
    polsek: "Polsek Banyumanik",
    desaBinaan: "Padangsari",
    logbooksHariIni: 4, // Pasif (minimal 5 per hari)
    laporanDitangani: 18,
    rating: 4.5,
    status: "Pasif",
    noHp: "081234567891"
  },
  {
    id: "BHAB-003",
    nama: "Bripka Ahmad Yani",
    pangkat: "Bripka",
    polres: "Polres Semarang",
    polsek: "Polsek Tembalang",
    desaBinaan: "Tembalang",
    logbooksHariIni: 8,
    laporanDitangani: 32,
    rating: 4.9,
    status: "Aktif",
    noHp: "081234567892"
  },
  {
    id: "BHAB-004",
    nama: "Aiptu Triyono",
    pangkat: "Aiptu",
    polres: "Polres Surakarta",
    polsek: "Polsek Laweyan",
    desaBinaan: "Penumping",
    logbooksHariIni: 6,
    laporanDitangani: 15,
    rating: 4.7,
    status: "Aktif",
    noHp: "081234567893"
  },
  {
    id: "BHAB-005",
    nama: "Aipda Hermawan",
    pangkat: "Aipda",
    polres: "Polres Surakarta",
    polsek: "Polsek Laweyan",
    desaBinaan: "Bumi",
    logbooksHariIni: 2, // Pasif
    laporanDitangani: 12,
    rating: 4.2,
    status: "Pasif",
    noHp: "081234567894"
  },
  {
    id: "BHAB-006",
    nama: "Bripka Slamet Riyadi",
    pangkat: "Bripka",
    polres: "Polres Surakarta",
    polsek: "Polsek Banjarsari",
    desaBinaan: "Kadipiro",
    logbooksHariIni: 9,
    laporanDitangani: 41,
    rating: 4.95,
    status: "Aktif",
    noHp: "081234567895"
  }
];

// Helper to get past ISO dates relative to now
const getPastDate = (minutesAgo: number): string => {
  return new Date(Date.now() - minutesAgo * 60 * 1000).toISOString();
};

export const initialLaporan: Laporan[] = [
  // 1. Darurat - Belum direspons (Melebihi 15 menit -> Escalated to Polsek, 30m -> Polres, 60m -> Polda)
  {
    id: "LAP-001",
    waktu: getPastDate(20), // 20 menit lalu (Eskalasi Polsek aktif)
    pelapor: "Ahmad Subarjo",
    noHpPelapor: "085111222333",
    kategori: "Darurat",
    deskripsi: "Kecelakaan lalu lintas beruntun melibatkan 3 kendaraan di Jalan Setiabudi. Diduga ada korban luka berat.",
    polres: "Polres Semarang",
    polsek: "Polsek Banyumanik",
    desa: "Pudakpayung",
    lat: -7.0620,
    lng: 110.4280,
    status: "Masuk",
    multimediaUrl: "https://images.unsplash.com/photo-1599733589046-9b8308b5b50d?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "LAP-002",
    waktu: getPastDate(45), // 45 menit lalu (Eskalasi Polres aktif)
    pelapor: "Siti Rahma",
    noHpPelapor: "085222333444",
    kategori: "Darurat",
    deskripsi: "Kebakaran ruko kelontong di area pemukiman padat penduduk. Api mulai merembet ke rumah sebelah.",
    polres: "Polres Semarang",
    polsek: "Polsek Tembalang",
    desa: "Tembalang",
    lat: -7.0505,
    lng: 110.4385,
    status: "Masuk",
    multimediaUrl: "https://images.unsplash.com/photo-1563201378-3691499aae4b?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "LAP-003",
    waktu: getPastDate(75), // 75 menit lalu (Eskalasi Polda aktif)
    pelapor: "Eko Prasetyo",
    noHpPelapor: "085333444555",
    kategori: "Darurat",
    deskripsi: "Bentrok antar warga kelurahan akibat salah paham. Beberapa orang bersenjata tajam terlihat di lokasi.",
    polres: "Polres Surakarta",
    polsek: "Polsek Laweyan",
    desa: "Penumping",
    lat: -7.5685,
    lng: 110.8090,
    status: "Masuk",
    multimediaUrl: "https://images.unsplash.com/photo-1578925262570-581373b57cc9?auto=format&fit=crop&w=600&q=80"
  },
  // 2. Keamanan/Konflik - Belum direspons (Eskalasi setelah 2 jam)
  {
    id: "LAP-004",
    waktu: getPastDate(150), // 2.5 jam lalu (Eskalasi Polsek aktif untuk Keamanan)
    pelapor: "Bambang Pamungkas",
    noHpPelapor: "085444555666",
    kategori: "Keamanan/Konflik",
    deskripsi: "Pencurian kotak amal di Masjid Baiturrahman. Pelaku terekam CCTV masjid, warga mulai berkumpul mencari pelaku.",
    polres: "Polres Surakarta",
    polsek: "Polsek Banjarsari",
    desa: "Kadipiro",
    lat: -7.5402,
    lng: 110.8190,
    status: "Masuk"
  },
  {
    id: "LAP-005",
    waktu: getPastDate(400), // ~6.6 jam lalu (Eskalasi Polres aktif untuk Keamanan)
    pelapor: "Hendro Wibowo",
    noHpPelapor: "085555666777",
    kategori: "Keamanan/Konflik",
    deskripsi: "Sengketa tapal batas tanah kebun yang memicu ketegangan fisik antar keluarga di kelurahan Bumi.",
    polres: "Polres Surakarta",
    polsek: "Polsek Laweyan",
    desa: "Bumi",
    lat: -7.5750,
    lng: 110.7930,
    status: "Masuk"
  },
  // 3. Pengaduan/Informasi - Belum direspons (Eskalasi setelah 6 jam)
  {
    id: "LAP-006",
    waktu: getPastDate(500), // ~8.3 jam lalu (Eskalasi Polsek aktif untuk Pengaduan)
    pelapor: "Rina Astuti",
    noHpPelapor: "085666777888",
    kategori: "Pengaduan/Informasi",
    deskripsi: "Laporan indikasi pungutan liar di pasar desa oleh sekelompok orang yang tidak dikenal.",
    polres: "Polres Semarang",
    polsek: "Polsek Banyumanik",
    desa: "Padangsari",
    lat: -7.0710,
    lng: 110.4210,
    status: "Masuk"
  },
  // 4. Laporan yang Diproses
  {
    id: "LAP-007",
    waktu: getPastDate(120),
    pelapor: "Wawan Kurniawan",
    noHpPelapor: "085777888999",
    kategori: "Keamanan/Konflik",
    deskripsi: "Kecurigaan aktivitas rumah kontrakan yang sering dikunjungi orang asing pada larut malam.",
    polres: "Polres Semarang",
    polsek: "Polsek Banyumanik",
    desa: "Pudakpayung",
    lat: -7.0680,
    lng: 110.4260,
    status: "Diproses",
    waktuResponsMenit: 12,
    logTindakLanjut: [
      { waktu: getPastDate(108), oleh: "Aiptu Budi Santoso", catatan: "Melakukan patroli dan koordinasi dengan ketua RT setempat untuk pengumpulan informasi." }
    ]
  },
  {
    id: "LAP-008",
    waktu: getPastDate(300),
    pelapor: "Diana Putri",
    noHpPelapor: "085888999000",
    kategori: "Pengaduan/Informasi",
    deskripsi: "Minimnya penerangan lampu jalan di sepanjang jalan lingkar timur, rawan kriminalitas malam.",
    polres: "Polres Surakarta",
    polsek: "Polsek Banjarsari",
    desa: "Kadipiro",
    lat: -7.5350,
    lng: 110.8250,
    status: "Diproses",
    waktuResponsMenit: 45,
    logTindakLanjut: [
      { waktu: getPastDate(255), oleh: "Bripka Slamet Riyadi", catatan: "Surat rekomendasi penambahan PJU telah dikirimkan ke Dinas Perhubungan Kota Surakarta." }
    ]
  },
  // 5. Laporan Ditindaklanjuti
  {
    id: "LAP-009",
    waktu: getPastDate(1440), // 1 hari lalu
    pelapor: "Susilo Bambang",
    noHpPelapor: "085999000111",
    kategori: "Keamanan/Konflik",
    deskripsi: "Tawuran pelajar yang sering terjadi di dekat jembatan penyeberangan pada sore hari.",
    polres: "Polres Surakarta",
    polsek: "Polsek Laweyan",
    desa: "Penumping",
    lat: -7.5650,
    lng: 110.8120,
    status: "Ditindaklanjuti",
    waktuResponsMenit: 15,
    logTindakLanjut: [
      { waktu: getPastDate(1425), oleh: "Aiptu Triyono", catatan: "Membubarkan kerumunan pelajar di lokasi." },
      { waktu: getPastDate(1200), oleh: "Aiptu Triyono", catatan: "Melaksanakan mediasi bersama kepala sekolah dan komite sekolah terkait." }
    ]
  },
  // 6. Laporan Selesai
  {
    id: "LAP-010",
    waktu: getPastDate(2880), // 2 hari lalu
    pelapor: "Agus Pratama",
    noHpPelapor: "085123456789",
    kategori: "Pengaduan/Informasi",
    deskripsi: "Sosialisasi bahaya narkoba di lingkungan karang taruna tingkat desa.",
    polres: "Polres Semarang",
    polsek: "Polsek Tembalang",
    desa: "Tembalang",
    lat: -7.0550,
    lng: 110.4420,
    status: "Selesai",
    waktuResponsMenit: 30,
    ratingWarga: 5,
    logTindakLanjut: [
      { waktu: getPastDate(2850), oleh: "Bripka Ahmad Yani", catatan: "Telah dikoordinasikan dan sosialisasi terlaksana dengan dihadiri 40 pemuda desa." }
    ]
  },
  // 7-22 Tambahan Laporan untuk mencukupi syarat minimal 20 laporan
  {
    id: "LAP-011",
    waktu: getPastDate(100),
    pelapor: "Aji Bayu",
    noHpPelapor: "085000000011",
    kategori: "Keamanan/Konflik",
    deskripsi: "Pencurian helm di parkiran minimarket. Pelaku tidak dikenal.",
    polres: "Polres Semarang",
    polsek: "Polsek Banyumanik",
    desa: "Pudakpayung",
    lat: -7.0655,
    lng: 110.4295,
    status: "Selesai",
    waktuResponsMenit: 15,
    ratingWarga: 4
  },
  {
    id: "LAP-012",
    waktu: getPastDate(180),
    pelapor: "Cici Paramida",
    noHpPelapor: "085000000012",
    kategori: "Pengaduan/Informasi",
    deskripsi: "Saluran air tersumbat sampah proyek jalan yang mengakibatkan luapan air ke teras rumah warga.",
    polres: "Polres Semarang",
    polsek: "Polsek Banyumanik",
    desa: "Padangsari",
    lat: -7.0725,
    lng: 110.4235,
    status: "Selesai",
    waktuResponsMenit: 25,
    ratingWarga: 5
  },
  {
    id: "LAP-013",
    waktu: getPastDate(420),
    pelapor: "Dedy Corbuzier",
    noHpPelapor: "085000000013",
    kategori: "Keamanan/Konflik",
    deskripsi: "Keributan sekelompok pemuda yang minum minuman keras di pos ronda perumahan.",
    polres: "Polres Semarang",
    polsek: "Polsek Tembalang",
    desa: "Tembalang",
    lat: -7.0490,
    lng: 110.4350,
    status: "Selesai",
    waktuResponsMenit: 8,
    ratingWarga: 4
  },
  {
    id: "LAP-014",
    waktu: getPastDate(600),
    pelapor: "Fajar Sadboy",
    noHpPelapor: "085000000014",
    kategori: "Pengaduan/Informasi",
    deskripsi: "Permintaan mediasi sengketa keluarga mengenai pembagian harta waris non-tanah.",
    polres: "Polres Semarang",
    polsek: "Polsek Tembalang",
    desa: "Tembalang",
    lat: -7.0520,
    lng: 110.4400,
    status: "Selesai",
    waktuResponsMenit: 60,
    ratingWarga: 4
  },
  {
    id: "LAP-015",
    waktu: getPastDate(800),
    pelapor: "Gading Marten",
    noHpPelapor: "085000000015",
    kategori: "Keamanan/Konflik",
    deskripsi: "Laporan dugaan adanya penipuan lowongan kerja fiktif berkedok pelatihan berbayar di kelurahan.",
    polres: "Polres Surakarta",
    polsek: "Polsek Laweyan",
    desa: "Penumping",
    lat: -7.5670,
    lng: 110.8080,
    status: "Selesai",
    waktuResponsMenit: 50,
    ratingWarga: 3
  },
  {
    id: "LAP-016",
    waktu: getPastDate(1200),
    pelapor: "Hesti Purwadinata",
    noHpPelapor: "085000000016",
    kategori: "Pengaduan/Informasi",
    deskripsi: "Keberadaan anjing liar yang galak dan menakuti anak-anak kecil saat berangkat mengaji.",
    polres: "Polres Surakarta",
    polsek: "Polsek Laweyan",
    desa: "Bumi",
    lat: -7.5740,
    lng: 110.7950,
    status: "Selesai",
    waktuResponsMenit: 35,
    ratingWarga: 5
  },
  {
    id: "LAP-017",
    waktu: getPastDate(1500),
    pelapor: "Irfan Hakim",
    noHpPelapor: "085000000017",
    kategori: "Keamanan/Konflik",
    deskripsi: "Pembobolan warung kelontong milik warga pada malam hari. Beberapa tabung gas elpiji raib.",
    polres: "Polres Surakarta",
    polsek: "Polsek Banjarsari",
    desa: "Kadipiro",
    lat: -7.5380,
    lng: 110.8200,
    status: "Selesai",
    waktuResponsMenit: 18,
    ratingWarga: 5
  },
  {
    id: "LAP-018",
    waktu: getPastDate(2000),
    pelapor: "Jessica Iskandar",
    noHpPelapor: "085000000018",
    kategori: "Pengaduan/Informasi",
    deskripsi: "Laporan warga asing yang menginap lebih dari 3x24 jam tanpa melapor ke RT/RW setempat.",
    polres: "Polres Surakarta",
    polsek: "Polsek Banjarsari",
    desa: "Kadipiro",
    lat: -7.5420,
    lng: 110.8170,
    status: "Selesai",
    waktuResponsMenit: 40,
    ratingWarga: 4
  },
  {
    id: "LAP-019",
    waktu: getPastDate(3200),
    pelapor: "Kaesang Pangarep",
    noHpPelapor: "085000000019",
    kategori: "Darurat",
    deskripsi: "Pohon tumbang menghalangi jalan utama akibat hujan angin deras. Arus lalu lintas lumpuh total.",
    polres: "Polres Surakarta",
    polsek: "Polsek Banjarsari",
    desa: "Kadipiro",
    lat: -7.5365,
    lng: 110.8210,
    status: "Selesai",
    waktuResponsMenit: 10,
    ratingWarga: 5
  },
  {
    id: "LAP-020",
    waktu: getPastDate(4000),
    pelapor: "Luna Maya",
    noHpPelapor: "085000000020",
    kategori: "Keamanan/Konflik",
    deskripsi: "Aksi balap liar oleh sekelompok pemuda di jalan lingkar pada malam minggu.",
    polres: "Polres Semarang",
    polsek: "Polsek Banyumanik",
    desa: "Pudakpayung",
    lat: -7.0640,
    lng: 110.4270,
    status: "Selesai",
    waktuResponsMenit: 20,
    ratingWarga: 4
  },
  {
    id: "LAP-021",
    waktu: getPastDate(5000),
    pelapor: "Mulan Jameela",
    noHpPelapor: "085000000021",
    kategori: "Pengaduan/Informasi",
    deskripsi: "Keluhan kebisingan dari studio musik rumahan yang beroperasi hingga larut malam tanpa peredam.",
    polres: "Polres Semarang",
    polsek: "Polsek Tembalang",
    desa: "Tembalang",
    lat: -7.0510,
    lng: 110.4390,
    status: "Selesai",
    waktuResponsMenit: 45,
    ratingWarga: 3
  },
  {
    id: "LAP-022",
    waktu: getPastDate(6000),
    pelapor: "Raffi Ahmad",
    noHpPelapor: "085000000022",
    kategori: "Darurat",
    deskripsi: "Keadaan darurat medis: warga lansia pingsan mendadak dan membutuhkan ambulan/bantuan cepat.",
    polres: "Polres Surakarta",
    polsek: "Polsek Laweyan",
    desa: "Penumping",
    lat: -7.5680,
    lng: 110.8100,
    status: "Selesai",
    waktuResponsMenit: 9,
    ratingWarga: 5
  }
];
