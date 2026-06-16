import React, { useState, useMemo } from 'react';
import { useStore } from '../store/useStore';
import { FileSpreadsheet, FileText, BarChart3 } from 'lucide-react';
import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

export const LaporanAgregat: React.FC = () => {
  const { laporan, bhabins, filters } = useStore();
  const [periode, setPeriode] = useState<'Mingguan' | 'Bulanan' | 'Tahunan'>('Bulanan');

  // Filter based on region (RBAC parameters)
  const regionFiltered = useMemo(() => {
    return laporan.filter((item) => {
      if (filters.selectedPolres !== 'all' && item.polres !== filters.selectedPolres) return false;
      if (filters.selectedPolsek !== 'all' && item.polsek !== filters.selectedPolsek) return false;
      return true;
    });
  }, [laporan, filters.selectedPolres, filters.selectedPolsek]);

  // Aggregate Data 1: Rekap per Kategori
  const rekapKategori = useMemo(() => {
    const categories: ('Darurat' | 'Keamanan/Konflik' | 'Pengaduan/Informasi')[] = [
      'Darurat', 'Keamanan/Konflik', 'Pengaduan/Informasi'
    ];

    return categories.map((kat) => {
      const items = regionFiltered.filter((r) => r.kategori === kat);
      const total = items.length;
      const selesai = items.filter((r) => r.status === 'Selesai').length;
      const rateSelesai = total > 0 ? Math.round((selesai / total) * 100) : 0;
      
      const responded = items.filter((r) => r.waktuResponsMenit !== undefined);
      const avgRespons = responded.length > 0
        ? Math.round(responded.reduce((sum, r) => sum + (r.waktuResponsMenit || 0), 0) / responded.length)
        : 0;

      return {
        kategori: kat,
        jumlahLaporan: total,
        penyelesaian: `${selesai} (${rateSelesai}%)`,
        avgRespons: `${avgRespons} Menit`
      };
    });
  }, [regionFiltered]);

  // Aggregate Data 2: Rekap per Polres (derived dynamically from data)
  const rekapPolres = useMemo(() => {
    // Extract unique polres from the filtered data — no hardcoding
    const polresList = [...new Set(regionFiltered.map(r => r.polres))].sort();
    
    return polresList.map((polres) => {
      const items = regionFiltered.filter((r) => r.polres === polres);
      const total = items.length;
      const selesai = items.filter((r) => r.status === 'Selesai').length;
      const rateSelesai = total > 0 ? Math.round((selesai / total) * 100) : 0;

      const responded = items.filter((r) => r.waktuResponsMenit !== undefined);
      const avgRespons = responded.length > 0
        ? Math.round(responded.reduce((sum, r) => sum + (r.waktuResponsMenit || 0), 0) / responded.length)
        : 0;

      return {
        polres,
        jumlahLaporan: total,
        penyelesaian: `${selesai} (${rateSelesai}%)`,
        avgRespons: `${avgRespons} Menit`
      };
    });
  }, [regionFiltered]);

  // Aggregate Data 3: Rekap per Bhabinkamtibmas
  const rekapBhabin = useMemo(() => {
    const activeBhabins = bhabins.filter((bhabin) => {
      if (filters.selectedPolres !== 'all' && bhabin.polres !== filters.selectedPolres) return false;
      if (filters.selectedPolsek !== 'all' && bhabin.polsek !== filters.selectedPolsek) return false;
      return true;
    });

    return activeBhabins.map((bhabin) => {
      const isAktif = bhabin.logbooksHariIni >= 5;
      return {
        nama: bhabin.nama,
        polsek: bhabin.polsek,
        logbooks: bhabin.logbooksHariIni,
        kasusDitangani: bhabin.laporanDitangani,
        rating: bhabin.rating.toFixed(2),
        keaktifan: isAktif ? 'Aktif' : 'Pasif'
      };
    });
  }, [bhabins, filters.selectedPolres, filters.selectedPolsek]);

  // Export to Excel Engine
  const exportToExcel = () => {
    const wb = XLSX.utils.book_new();

    // Sheet 1: Kategori
    const wsKategori = XLSX.utils.json_to_sheet(
      rekapKategori.map(d => ({
        'Kategori Laporan': d.kategori,
        'Jumlah Laporan': d.jumlahLaporan,
        'Penyelesaian (Kasus / Rate %)': d.penyelesaian,
        'Rata-rata Waktu Respons': d.avgRespons
      }))
    );
    XLSX.utils.book_append_sheet(wb, wsKategori, "Rekap Kategori");

    // Sheet 2: Polres
    const wsPolres = XLSX.utils.json_to_sheet(
      rekapPolres.map(d => ({
        'Nama Polres': d.polres,
        'Jumlah Laporan': d.jumlahLaporan,
        'Penyelesaian (Kasus / Rate %)': d.penyelesaian,
        'Rata-rata Waktu Respons': d.avgRespons
      }))
    );
    XLSX.utils.book_append_sheet(wb, wsPolres, "Rekap Wilayah Polres");

    // Sheet 3: Bhabinkamtibmas
    const wsBhabin = XLSX.utils.json_to_sheet(
      rekapBhabin.map(d => ({
        'Nama Bhabinkamtibmas': d.nama,
        'Polsek': d.polsek,
        'Logbooks Hari Ini': d.logbooks,
        'Total Laporan Ditangani': d.kasusDitangani,
        'Rating Kepuasan Warga': d.rating,
        'Status Keaktifan': d.keaktifan
      }))
    );
    XLSX.utils.book_append_sheet(wb, wsBhabin, "Rekap Kinerja Anggota");

    XLSX.writeFile(wb, `SINAR_Jateng_Rekap_Agregat_${periode.toUpperCase()}_${new Date().toISOString().slice(0,10)}.xlsx`);
  };

  // Export to PDF Engine
  const exportToPDF = () => {
    const doc = new jsPDF();
    const timestamp = new Date().toLocaleString('id-ID');
    
    // Header
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text("SISTEM INFORMASI BHABINKAMTIBMAS ANDALAN RAKYAT (SINAR)", 14, 18);
    doc.setFontSize(11);
    doc.text(`LAPORAN AGREGAT KINERJA POLDA JAWA TENGAH - PERIODE ${periode.toUpperCase()}`, 14, 25);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text(`Waktu Cetak Dokumen: ${timestamp} | Klasifikasi: Rahasia Dinas / Internal Polri`, 14, 30);
    doc.setDrawColor(30, 41, 59);
    doc.line(14, 32, 196, 32);

    // Section 1: Kategori
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("1. REKAPITULASI LAPORAN BERDASARKAN KATEGORI", 14, 40);
    (doc as any).autoTable({
      startY: 43,
      head: [['Kategori Laporan', 'Jumlah Laporan', 'Tingkat Penyelesaian', 'Rata-rata Waktu Respons']],
      body: rekapKategori.map(d => [d.kategori, d.jumlahLaporan, d.penyelesaian, d.avgRespons]),
      theme: 'grid',
      headStyles: { fillColor: [30, 64, 175] }
    });

    // Section 2: Polres
    const lastY1 = (doc as any).lastAutoTable.finalY + 10;
    doc.setFont("helvetica", "bold");
    doc.text("2. SEBARAN LAPORAN TINGKAT POLRES", 14, lastY1);
    (doc as any).autoTable({
      startY: lastY1 + 3,
      head: [['Nama Polres', 'Jumlah Laporan', 'Tingkat Penyelesaian', 'Rata-rata Waktu Respons']],
      body: rekapPolres.map(d => [d.polres, d.jumlahLaporan, d.penyelesaian, d.avgRespons]),
      theme: 'grid',
      headStyles: { fillColor: [30, 64, 175] }
    });

    // Section 3: Bhabin (New Page if needed)
    doc.addPage();
    doc.setFont("helvetica", "bold");
    doc.text("3. REKAPITULASI KINERJA INDIVIDU BHABINKAMTIBMAS", 14, 18);
    (doc as any).autoTable({
      startY: 21,
      head: [['Nama Bhabinkamtibmas', 'Polsek', 'Logbooks Hari Ini', 'Total Kasus Ditangani', 'Rating Warga', 'Keaktifan']],
      body: rekapBhabin.map(d => [d.nama, d.polsek, d.logbooks, d.kasusDitangani, d.rating, d.keaktifan]),
      theme: 'grid',
      headStyles: { fillColor: [30, 64, 175] }
    });

    doc.save(`SINAR_Jateng_Rekap_Agregat_${periode.toUpperCase()}_${new Date().toISOString().slice(0,10)}.pdf`);
  };

  return (
    <div className="space-y-6">
      {/* Configuration Box */}
      <div className="bg-police-card border border-police-border rounded-xl p-5 shadow-lg flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center space-x-2">
          <BarChart3 className="w-5 h-5 text-police-gold" />
          <div>
            <h3 className="font-bold text-white text-base">Rekapitulasi Agregat</h3>
            <p className="text-xs text-slate-400">Pilih rentang waktu untuk mengompilasi statistik.</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center space-x-2 bg-police-deep px-3 py-1.5 rounded-lg border border-police-border">
            <span className="text-xs text-slate-400 font-semibold">Periode Laporan:</span>
            <select
              value={periode}
              onChange={(e) => setPeriode(e.target.value as any)}
              className="bg-transparent text-xs text-white border-none focus:ring-0 outline-none cursor-pointer font-bold"
            >
              <option value="Mingguan" className="bg-police-card text-white">Mingguan</option>
              <option value="Bulanan" className="bg-police-card text-white">Bulanan</option>
              <option value="Tahunan" className="bg-police-card text-white">Tahunan</option>
            </select>
          </div>

          <button
            onClick={exportToExcel}
            className="flex items-center space-x-2 px-4 py-2 bg-emerald-950/40 text-emerald-400 hover:bg-emerald-900/30 border border-emerald-900/50 rounded-lg text-xs font-bold transition-all"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Ekspor ke Excel</span>
          </button>

          <button
            onClick={exportToPDF}
            className="flex items-center space-x-2 px-4 py-2 bg-rose-950/40 text-rose-400 hover:bg-rose-900/30 border border-rose-900/50 rounded-lg text-xs font-bold transition-all"
          >
            <FileText className="w-4 h-4" />
            <span>Ekspor ke PDF</span>
          </button>
        </div>
      </div>

      {/* Previews Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category breakdown preview */}
        <div className="bg-police-card border border-police-border rounded-xl p-5 shadow-lg">
          <h4 className="font-bold text-white text-sm border-b border-police-border pb-3 mb-3 flex items-center space-x-2">
            <div className="w-2 h-2 rounded-full bg-police-accent"></div>
            <span>Preview: Ringkasan Per Kategori</span>
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-medium text-slate-300">
              <thead className="bg-police-deep/40 text-slate-400 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-2.5 px-3">Kategori</th>
                  <th className="py-2.5 px-3 text-center">Jumlah Laporan</th>
                  <th className="py-2.5 px-3 text-center">Penyelesaian (Rate %)</th>
                  <th className="py-2.5 px-3 text-center">Waktu Tanggap</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-police-border">
                {rekapKategori.map((d) => (
                  <tr key={d.kategori} className="hover:bg-police-cardHover/40">
                    <td className="py-3 px-3 text-white font-bold">{d.kategori}</td>
                    <td className="py-3 px-3 text-center font-bold text-police-accent">{d.jumlahLaporan}</td>
                    <td className="py-3 px-3 text-center">{d.penyelesaian}</td>
                    <td className="py-3 px-3 text-center text-slate-400">{d.avgRespons}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Polres breakdown preview */}
        <div className="bg-police-card border border-police-border rounded-xl p-5 shadow-lg">
          <h4 className="font-bold text-white text-sm border-b border-police-border pb-3 mb-3 flex items-center space-x-2">
            <div className="w-2 h-2 rounded-full bg-police-accent"></div>
            <span>Preview: Ringkasan Per Polres</span>
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-medium text-slate-300">
              <thead className="bg-police-deep/40 text-slate-400 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-2.5 px-3">Polres</th>
                  <th className="py-2.5 px-3 text-center">Jumlah Laporan</th>
                  <th className="py-2.5 px-3 text-center">Penyelesaian (Rate %)</th>
                  <th className="py-2.5 px-3 text-center">Waktu Tanggap</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-police-border">
                {rekapPolres.map((d) => (
                  <tr key={d.polres} className="hover:bg-police-cardHover/40">
                    <td className="py-3 px-3 text-white font-bold">{d.polres}</td>
                    <td className="py-3 px-3 text-center font-bold text-police-accent">{d.jumlahLaporan}</td>
                    <td className="py-3 px-3 text-center">{d.penyelesaian}</td>
                    <td className="py-3 px-3 text-center text-slate-400">{d.avgRespons}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
export default LaporanAgregat;
