import React from 'react';
import { useStore } from '../store/useStore';
import { FileWarning, Clock, AlertTriangle, Users } from 'lucide-react';

export const KPICards: React.FC = () => {
  const { laporan, bhabins, filters } = useStore();

  // Apply active region filters
  const filteredLaporan = laporan.filter((item) => {
    if (filters.selectedPolres !== 'all' && item.polres !== filters.selectedPolres) return false;
    if (filters.selectedPolsek !== 'all' && item.polsek !== filters.selectedPolsek) return false;
    return true;
  });

  const filteredBhabins = bhabins.filter((bhabin) => {
    if (filters.selectedPolres !== 'all' && bhabin.polres !== filters.selectedPolres) return false;
    if (filters.selectedPolsek !== 'all' && bhabin.polsek !== filters.selectedPolsek) return false;
    return true;
  });

  // KPI 1: Total Laporan Masuk Hari Ini (created within 24 hours)
  const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000;
  const laporanHariIni = filteredLaporan.filter(
    (item) => new Date(item.waktu).getTime() >= oneDayAgo
  ).length;

  // KPI 2: Rata-rata Respons Rate (%) & Rata-rata Waktu Respons
  const totalLaporan = filteredLaporan.length;
  const respondedLaporan = filteredLaporan.filter((item) => item.status !== 'Masuk');
  const responsRate = totalLaporan > 0 ? Math.round((respondedLaporan.length / totalLaporan) * 100) : 0;

  // Calculate average response time
  const reportsWithResponseTime = respondedLaporan.filter((item) => item.waktuResponsMenit !== undefined);
  const avgResponseTime = reportsWithResponseTime.length > 0
    ? Math.round(reportsWithResponseTime.reduce((sum, item) => sum + (item.waktuResponsMenit || 0), 0) / reportsWithResponseTime.length)
    : 0;

  // KPI 3: Gap Analysis: Wilayah dengan laporan terbengkalai ('Masuk') tertinggi
  const unrespondedReports = filteredLaporan.filter((item) => item.status === 'Masuk');
  
  let gapWilayah = 'Tidak ada';
  let gapCount = 0;

  if (unrespondedReports.length > 0) {
    const counts: Record<string, number> = {};
    
    unrespondedReports.forEach((item) => {
      // Determine what grouping unit based on current hierarchy filter
      let key = '';
      if (filters.selectedPolres === 'all') {
        key = item.polres;
      } else if (filters.selectedPolsek === 'all') {
        key = item.polsek;
      } else {
        key = item.desa;
      }
      counts[key] = (counts[key] || 0) + 1;
    });

    // Find max
    let maxKey = '';
    let maxVal = -1;
    Object.entries(counts).forEach(([key, val]) => {
      if (val > maxVal) {
        maxVal = val;
        maxKey = key;
      }
    });

    gapWilayah = maxKey;
    gapCount = maxVal;
  }

  // KPI 4: Jumlah Bhabinkamtibmas Aktif (min 5 logbook per hari)
  const activeBhabins = filteredBhabins.filter((bhabin) => bhabin.logbooksHariIni >= 5).length;
  const totalBhabins = filteredBhabins.length;
  const activePercent = totalBhabins > 0 ? Math.round((activeBhabins / totalBhabins) * 100) : 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
      {/* Card 1: Total Laporan Masuk */}
      <div className="bg-police-card border border-police-border rounded-xl p-5 hover:border-police-accent/30 transition-all duration-300 shadow-lg relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:scale-110 transition-transform">
          <FileWarning className="w-16 h-16 text-white" />
        </div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Laporan Masuk (24J)</span>
          <div className="p-1.5 bg-sky-950/40 border border-sky-500/30 text-sky-400 rounded-lg">
            <FileWarning className="w-5 h-5" />
          </div>
        </div>
        <div className="flex items-baseline space-x-2">
          <span className="text-3xl font-extrabold text-white">{laporanHariIni}</span>
          <span className="text-xs text-slate-400">Kasus</span>
        </div>
        <div className="text-[11px] text-slate-400 mt-2">
          Dari total <span className="text-police-accent font-semibold">{totalLaporan}</span> laporan keseluruhan.
        </div>
      </div>

      {/* Card 2: Respons Rate */}
      <div className="bg-police-card border border-police-border rounded-xl p-5 hover:border-police-accent/30 transition-all duration-300 shadow-lg relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:scale-110 transition-transform">
          <Clock className="w-16 h-16 text-white" />
        </div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Respons Rate & Waktu</span>
          <div className="p-1.5 bg-emerald-950/40 border border-emerald-500/30 text-emerald-400 rounded-lg">
            <Clock className="w-5 h-5" />
          </div>
        </div>
        <div className="flex items-baseline space-x-2">
          <span className="text-3xl font-extrabold text-white">{responsRate}%</span>
          <span className="text-xs text-slate-400">({avgResponseTime > 0 ? `${avgResponseTime}m` : '0m'})</span>
        </div>
        <div className="text-[11px] text-slate-400 mt-2">
          Persentase aduan yang ditangani petugas.
        </div>
      </div>

      {/* Card 3: Gap Analysis */}
      <div className="bg-police-card border border-police-border rounded-xl p-5 hover:border-police-accent/30 transition-all duration-300 shadow-lg relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:scale-110 transition-transform">
          <AlertTriangle className="w-16 h-16 text-white" />
        </div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Gap Analysis (Terbengkalai)</span>
          <div className="p-1.5 bg-amber-950/40 border border-amber-500/30 text-amber-400 rounded-lg">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>
        <div className="flex flex-col justify-center">
          <span className="text-lg font-bold text-white truncate max-w-full">
            {gapWilayah}
          </span>
          <span className="text-xs text-police-danger font-semibold mt-0.5">
            {gapCount > 0 ? `${gapCount} Laporan Belum Direspons` : 'Tidak ada antrean laporan'}
          </span>
        </div>
        <div className="text-[11px] text-slate-400 mt-2">
          Kategori daerah paling butuh tindak lanjut.
        </div>
      </div>

      {/* Card 4: Bhabin Aktif */}
      <div className="bg-police-card border border-police-border rounded-xl p-5 hover:border-police-accent/30 transition-all duration-300 shadow-lg relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:scale-110 transition-transform">
          <Users className="w-16 h-16 text-white" />
        </div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Bhabinkamtibmas Aktif</span>
          <div className="p-1.5 bg-indigo-950/40 border border-indigo-500/30 text-indigo-400 rounded-lg">
            <Users className="w-5 h-5" />
          </div>
        </div>
        <div className="flex items-baseline space-x-2">
          <span className="text-3xl font-extrabold text-white">
            {activeBhabins}/{totalBhabins}
          </span>
          <span className="text-xs text-slate-400">({activePercent}%)</span>
        </div>
        <div className="text-[11px] text-slate-400 mt-2">
          Petugas dengan minimal 5 logbook hari ini.
        </div>
      </div>
    </div>
  );
};
export default KPICards;
