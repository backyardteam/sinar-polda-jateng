import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { Award, ShieldCheck, UserCheck, Star, Search, Filter } from 'lucide-react';

interface RankingAnggotaProps {
  limit?: number; // if specified, only shows top N (dashboard view)
}

export const RankingAnggota: React.FC<RankingAnggotaProps> = ({ limit }) => {
  const { bhabins, filters, setActiveTab } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'logbooks' | 'rating'>('logbooks');

  // Filter based on region (RBAC compliance)
  const regionFiltered = bhabins.filter((bhabin) => {
    if (filters.selectedPolres !== 'all' && bhabin.polres !== filters.selectedPolres) return false;
    if (filters.selectedPolsek !== 'all' && bhabin.polsek !== filters.selectedPolsek) return false;
    return true;
  });

  // Filter based on search input
  const searchedBhabins = regionFiltered.filter((bhabin) => {
    const term = searchTerm.toLowerCase();
    return (
      bhabin.nama.toLowerCase().includes(term) ||
      bhabin.desaBinaan.toLowerCase().includes(term) ||
      bhabin.polsek.toLowerCase().includes(term)
    );
  });

  // Sort Bhabin: logbooks (logbooksHariIni) or rating
  const sortedBhabins = [...searchedBhabins].sort((a, b) => {
    if (sortBy === 'logbooks') {
      return b.logbooksHariIni - a.logbooksHariIni;
    } else {
      return b.rating - a.rating;
    }
  });

  // Apply limit for Dashboard view
  const displayedBhabins = limit ? sortedBhabins.slice(0, limit) : sortedBhabins;

  return (
    <div className="bg-police-card border border-police-border rounded-xl p-5 shadow-lg flex flex-col">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-police-border mb-4 gap-3">
        <div className="flex items-center space-x-2">
          <Award className="w-5 h-5 text-police-gold" />
          <h3 className="font-bold text-white text-base">
            {limit ? `Peringkat Kinerja Bhabinkamtibmas (Top ${limit})` : 'Kinerja Keseluruhan Bhabinkamtibmas'}
          </h3>
        </div>

        {/* Filters & Actions */}
        {!limit ? (
          <div className="flex flex-wrap items-center gap-3">
            {/* Search Input */}
            <div className="flex items-center space-x-2 bg-police-deep px-3 py-1.5 rounded-lg border border-police-border w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Cari nama, polsek, desa..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-transparent border-none text-xs text-white placeholder-slate-500 focus:ring-0 outline-none w-full font-medium"
              />
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center space-x-1.5 bg-police-deep px-2.5 py-1.5 rounded-lg border border-police-border">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-transparent text-xs text-white border-none focus:ring-0 outline-none cursor-pointer font-medium"
              >
                <option value="logbooks" className="bg-police-card text-white">Urut: Logbook Terbanyak</option>
                <option value="rating" className="bg-police-card text-white">Urut: Rating Warga</option>
              </select>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setActiveTab('kinerja')}
            className="text-xs font-bold text-police-accent hover:underline flex items-center"
          >
            Lihat semua anggota &rarr;
          </button>
        )}
      </div>

      {/* Table Container */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs font-medium text-slate-300">
          <thead className="bg-police-deep/50 text-slate-400 uppercase tracking-wider text-[10px] border-b border-police-border">
            <tr>
              <th className="py-3 px-4">Pangkat & Nama</th>
              <th className="py-3 px-4">Polres</th>
              <th className="py-3 px-4">Polsek</th>
              <th className="py-3 px-4">Desa Binaan</th>
              <th className="py-3 px-4 text-center">Logbook (Hari Ini)</th>
              <th className="py-3 px-4 text-center">Kasus Ditangani</th>
              <th className="py-3 px-4 text-center">Rating Kepuasan</th>
              <th className="py-3 px-4 text-center">Status Keaktifan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-police-border">
            {displayedBhabins.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-slate-500 font-semibold">
                  Tidak ada data Bhabinkamtibmas dalam wilayah ini.
                </td>
              </tr>
            ) : (
              displayedBhabins.map((bhabin) => {
                const isAktif = bhabin.logbooksHariIni >= 5;
                return (
                  <tr key={bhabin.id} className="hover:bg-police-cardHover/50 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-white flex items-center space-x-2">
                      <ShieldCheck className="w-4 h-4 text-police-accent" />
                      <span>{bhabin.pangkat} {bhabin.nama}</span>
                    </td>
                    <td className="py-3.5 px-4">{bhabin.polres}</td>
                    <td className="py-3.5 px-4">{bhabin.polsek}</td>
                    <td className="py-3.5 px-4">Kel. {bhabin.desaBinaan}</td>
                    <td className="py-3.5 px-4 text-center font-bold text-slate-100">
                      {bhabin.logbooksHariIni}
                    </td>
                    <td className="py-3.5 px-4 text-center text-slate-200">
                      {bhabin.laporanDitangani}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <div className="flex items-center justify-center space-x-1">
                        <Star className="w-3.5 h-3.5 text-police-gold fill-police-gold" />
                        <span className="font-bold text-white">{bhabin.rating.toFixed(2)}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span
                        className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          isAktif
                            ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-900/60'
                            : 'bg-rose-950/40 text-rose-400 border border-rose-900/60'
                        }`}
                      >
                        <UserCheck className="w-3 h-3" />
                        <span>{isAktif ? 'Aktif' : 'Pasif'}</span>
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
export default RankingAnggota;
