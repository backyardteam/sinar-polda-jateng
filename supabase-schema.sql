-- =========================================================================
-- DATABASE SCHEMA FOR SINAR E-POLICE SYSTEM
-- COMPLIANT WITH SPBE & UU PDP SECURITY POLICIES
-- Target Platform: Supabase / PostgreSQL
-- =========================================================================

-- 1. Create Bhabinkamtibmas Table
CREATE TABLE IF NOT EXISTS bhabins (
    id VARCHAR(50) PRIMARY KEY,
    nama VARCHAR(150) NOT NULL,
    pangkat VARCHAR(50) NOT NULL,
    polres VARCHAR(100) NOT NULL,
    polsek VARCHAR(100) NOT NULL,
    desa_binaan VARCHAR(100) NOT NULL,
    logbooks_hari_ini INT DEFAULT 0,
    laporan_ditangani INT DEFAULT 0,
    rating NUMERIC(3, 2) DEFAULT 0.00,
    status VARCHAR(20) DEFAULT 'Pasif' CHECK (status IN ('Aktif', 'Pasif')),
    no_hp VARCHAR(20) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Create Citizens' Report Table (Laporan Warga)
CREATE TABLE IF NOT EXISTS laporan (
    id VARCHAR(50) PRIMARY KEY,
    waktu TIMESTAMP WITH TIME ZONE NOT NULL,
    pelapor VARCHAR(150) NOT NULL,
    no_hp_pelapor VARCHAR(20) NOT NULL,
    kategori VARCHAR(50) NOT NULL CHECK (kategori IN ('Darurat', 'Keamanan/Konflik', 'Pengaduan/Informasi')),
    deskripsi TEXT NOT NULL,
    polres VARCHAR(100) NOT NULL,
    polsek VARCHAR(100) NOT NULL,
    desa VARCHAR(100) NOT NULL,
    lat NUMERIC(9, 6) NOT NULL,
    lng NUMERIC(9, 6) NOT NULL,
    status VARCHAR(30) DEFAULT 'Masuk' CHECK (status IN ('Masuk', 'Diproses', 'Ditindaklanjuti', 'Selesai')),
    waktu_respons_menit INT,
    rating_warga INT CHECK (rating_warga BETWEEN 1 AND 5),
    multimedia_url TEXT,
    log_tindak_lanjut JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Create Audit Logs Table (For SPBE Compliant Access Logging)
CREATE TABLE IF NOT EXISTS audit_logs (
    id BIGSERIAL PRIMARY KEY,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    action VARCHAR(100) NOT NULL,
    actor VARCHAR(100) NOT NULL,
    details TEXT NOT NULL,
    compliance VARCHAR(150) DEFAULT 'UU PDP No. 27/2022 & Perpres SPBE No. 95/2018',
    encryption VARCHAR(50) DEFAULT 'AES-256'
);

-- Indexing for high efficiency queries
CREATE INDEX IF NOT EXISTS idx_laporan_polres_polsek ON laporan(polres, polsek);
CREATE INDEX IF NOT EXISTS idx_bhabins_polres_polsek ON bhabins(polres, polsek);
CREATE INDEX IF NOT EXISTS idx_audit_timestamp ON audit_logs(timestamp);

-- =========================================================================
-- SEED DATA PRE-POPULATION
-- =========================================================================

-- Seed Bhabinkamtibmas Data
INSERT INTO bhabins (id, nama, pangkat, polres, polsek, desa_binaan, logbooks_hari_ini, laporan_ditangani, rating, status, no_hp) VALUES
('BHAB-001', 'Aiptu Budi Santoso', 'Aiptu', 'Polres Semarang', 'Polsek Banyumanik', 'Pudakpayung', 7, 24, 4.80, 'Aktif', '081234567890')
ON CONFLICT (id) DO UPDATE SET logbooks_hari_ini = EXCLUDED.logbooks_hari_ini, status = EXCLUDED.status;

INSERT INTO bhabins (id, nama, pangkat, polres, polsek, desa_binaan, logbooks_hari_ini, laporan_ditangani, rating, status, no_hp) VALUES
('BHAB-002', 'Aipda Joko Widodo', 'Aipda', 'Polres Semarang', 'Polsek Banyumanik', 'Padangsari', 4, 18, 4.50, 'Pasif', '081234567891')
ON CONFLICT (id) DO UPDATE SET logbooks_hari_ini = EXCLUDED.logbooks_hari_ini, status = EXCLUDED.status;

INSERT INTO bhabins (id, nama, pangkat, polres, polsek, desa_binaan, logbooks_hari_ini, laporan_ditangani, rating, status, no_hp) VALUES
('BHAB-003', 'Bripka Ahmad Yani', 'Bripka', 'Polres Semarang', 'Polsek Tembalang', 'Tembalang', 8, 32, 4.90, 'Aktif', '081234567892')
ON CONFLICT (id) DO UPDATE SET logbooks_hari_ini = EXCLUDED.logbooks_hari_ini, status = EXCLUDED.status;

INSERT INTO bhabins (id, nama, pangkat, polres, polsek, desa_binaan, logbooks_hari_ini, laporan_ditangani, rating, status, no_hp) VALUES
('BHAB-004', 'Aiptu Triyono', 'Aiptu', 'Polres Surakarta', 'Polsek Laweyan', 'Penumping', 6, 15, 4.70, 'Aktif', '081234567893')
ON CONFLICT (id) DO UPDATE SET logbooks_hari_ini = EXCLUDED.logbooks_hari_ini, status = EXCLUDED.status;

INSERT INTO bhabins (id, nama, pangkat, polres, polsek, desa_binaan, logbooks_hari_ini, laporan_ditangani, rating, status, no_hp) VALUES
('BHAB-005', 'Aipda Hermawan', 'Aipda', 'Polres Surakarta', 'Polsek Laweyan', 'Bumi', 2, 12, 4.20, 'Pasif', '081234567894')
ON CONFLICT (id) DO UPDATE SET logbooks_hari_ini = EXCLUDED.logbooks_hari_ini, status = EXCLUDED.status;

INSERT INTO bhabins (id, nama, pangkat, polres, polsek, desa_binaan, logbooks_hari_ini, laporan_ditangani, rating, status, no_hp) VALUES
('BHAB-006', 'Bripka Slamet Riyadi', 'Bripka', 'Polres Surakarta', 'Polsek Banjarsari', 'Kadipiro', 9, 41, 4.95, 'Aktif', '081234567895')
ON CONFLICT (id) DO UPDATE SET logbooks_hari_ini = EXCLUDED.logbooks_hari_ini, status = EXCLUDED.status;

-- Seed Laporan Data (Sample reports with ISO Dates)
INSERT INTO laporan (id, waktu, pelapor, no_hp_pelapor, kategori, deskripsi, polres, polsek, desa, lat, lng, status, waktu_respons_menit, rating_warga, multimedia_url, log_tindak_lanjut) VALUES
('LAP-001', NOW() - INTERVAL '20 minutes', 'Ahmad Subarjo', '085111222333', 'Darurat', 'Kecelakaan lalu lintas beruntun melibatkan 3 kendaraan di Jalan Setiabudi. Diduga ada korban luka berat.', 'Polres Semarang', 'Polsek Banyumanik', 'Pudakpayung', -7.062000, 110.428000, 'Masuk', NULL, NULL, 'https://images.unsplash.com/photo-1599733589046-9b8308b5b50d?auto=format&fit=crop&w=600&q=80', '[]'::jsonb)
ON CONFLICT (id) DO NOTHING;

INSERT INTO laporan (id, waktu, pelapor, no_hp_pelapor, kategori, deskripsi, polres, polsek, desa, lat, lng, status, waktu_respons_menit, rating_warga, multimedia_url, log_tindak_lanjut) VALUES
('LAP-002', NOW() - INTERVAL '45 minutes', 'Siti Rahma', '085222333444', 'Darurat', 'Kebakaran ruko kelontong di area pemukiman padat penduduk. Api mulai merembet ke rumah sebelah.', 'Polres Semarang', 'Polsek Tembalang', 'Tembalang', -7.050500, 110.438500, 'Masuk', NULL, NULL, 'https://images.unsplash.com/photo-1563201378-3691499aae4b?auto=format&fit=crop&w=600&q=80', '[]'::jsonb)
ON CONFLICT (id) DO NOTHING;

INSERT INTO laporan (id, waktu, pelapor, no_hp_pelapor, kategori, deskripsi, polres, polsek, desa, lat, lng, status, waktu_respons_menit, rating_warga, multimedia_url, log_tindak_lanjut) VALUES
('LAP-003', NOW() - INTERVAL '75 minutes', 'Eko Prasetyo', '085333444555', 'Darurat', 'Bentrok antar warga kelurahan akibat salah paham. Beberapa orang bersenjata tajam terlihat di lokasi.', 'Polres Surakarta', 'Polsek Laweyan', 'Penumping', -7.568500, 110.809000, 'Masuk', NULL, NULL, 'https://images.unsplash.com/photo-1578925262570-581373b57cc9?auto=format&fit=crop&w=600&q=80', '[]'::jsonb)
ON CONFLICT (id) DO NOTHING;

INSERT INTO laporan (id, waktu, pelapor, no_hp_pelapor, kategori, deskripsi, polres, polsek, desa, lat, lng, status, waktu_respons_menit, rating_warga, multimedia_url, log_tindak_lanjut) VALUES
('LAP-004', NOW() - INTERVAL '150 minutes', 'Bambang Pamungkas', '085444555666', 'Keamanan/Konflik', 'Pencurian kotak amal di Masjid Baiturrahman. Pelaku terekam CCTV masjid, warga mulai berkumpul mencari pelaku.', 'Polres Surakarta', 'Polsek Banjarsari', 'Kadipiro', -7.540200, 110.819000, 'Masuk', NULL, NULL, NULL, '[]'::jsonb)
ON CONFLICT (id) DO NOTHING;

INSERT INTO laporan (id, waktu, pelapor, no_hp_pelapor, kategori, deskripsi, polres, polsek, desa, lat, lng, status, waktu_respons_menit, rating_warga, multimedia_url, log_tindak_lanjut) VALUES
('LAP-007', NOW() - INTERVAL '120 minutes', 'Wawan Kurniawan', '085777888999', 'Keamanan/Konflik', 'Kecurigaan aktivitas rumah kontrakan yang sering dikunjungi orang asing pada larut malam.', 'Polres Semarang', 'Polsek Banyumanik', 'Pudakpayung', -7.068000, 110.426000, 'Diproses', 12, NULL, NULL, '[{"oleh": "Aiptu Budi Santoso", "waktu": "2026-06-15T10:13:50.000Z", "catatan": "Melakukan patroli dan koordinasi dengan ketua RT setempat untuk pengumpulan informasi."}]'::jsonb)
ON CONFLICT (id) DO NOTHING;

-- Log audit seeds
INSERT INTO audit_logs (action, actor, details) VALUES 
('DB_SETUP', 'SYSTEM', 'Database Schema and tables compiled for SINAR E-Police system');
