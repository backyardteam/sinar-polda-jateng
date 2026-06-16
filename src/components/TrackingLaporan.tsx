import React, { useState } from 'react';
import { useStore, Laporan } from '../store/useStore';
import { 
  FileText, 
  MapPin, 
  Phone, 
  User, 
  Paperclip,
  Eye,
  Filter
} from 'lucide-react';

export const TrackingLaporan: React.FC = () => {
  const { laporan, filters, updateFilters } = useStore();
  const [selectedReport, setSelectedReport] = useState<Laporan | null>(null);

  // Apply Region Filters (RBAC Enforcement)
  const regionFiltered = laporan.filter((item) => {
    if (filters.selectedPolres !== 'all' && item.polres !== filters.selectedPolres) return false;
    if (filters.selectedPolsek !== 'all' && item.polsek !== filters.selectedPolsek) return false;
    return true;
  });

  // Apply Status & Category Filters
  const fullyFiltered = regionFiltered.filter((item) => {
    if (filters.status !== 'all' && item.status !== filters.status) return false;
    if (filters.category !== 'all' && item.kategori !== filters.category) return false;
    return true;
  });

  const getStatusStyle = (status: Laporan['status']) => {
    switch (status) {
      case 'Masuk':
        return 'bg-rose-950/40 text-rose-400 border border-rose-900/60';
      case 'Diproses':
        return 'bg-amber-950/40 text-amber-400 border border-amber-900/60';
      case 'Ditindaklanjuti':
        return 'bg-blue-950/40 text-blue-400 border border-blue-900/60';
      case 'Selesai':
        return 'bg-emerald-950/40 text-emerald-400 border border-emerald-900/60';
      default:
        return 'bg-slate-800 text-slate-300';
    }
  };

  const getKategoriStyle = (kat: Laporan['kategori']) => {
    switch (kat) {
      case 'Darurat':
        return 'text-rose-400 font-bold';
      case 'Keamanan/Konflik':
        return 'text-amber-400 font-bold';
      case 'Pengaduan/Informasi':
        return 'text-sky-400 font-bold';
      default:
        return 'text-slate-300';
    }
  };

  return (
    <div className="bg-police-card border border-police-border rounded-xl p-5 shadow-lg flex flex-col">
      {/* Filters Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between pb-4 border-b border-police-border mb-4 gap-3">
        <div className="flex items-center space-x-2">
          <FileText className="w-5 h-5 text-police-accent" />
          <h3 className="font-bold text-white text-base">Tracking Status Laporan Warga ({fullyFiltered.length})</h3>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Status Filter */}
          <div className="flex items-center space-x-1.5 bg-police-deep px-2.5 py-1.5 rounded-lg border border-police-border">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-xs text-slate-400">Status:</span>
            <select
              value={filters.status}
              onChange={(e) => updateFilters({ status: e.target.value as any })}
              className="bg-transparent text-xs text-white border-none focus:ring-0 outline-none cursor-pointer font-semibold"
            >
              <option value="all" className="bg-police-card text-white">Semua Status</option>
              <option value="Masuk" className="bg-police-card text-white">Masuk</option>
              <option value="Diproses" className="bg-police-card text-white">Diproses</option>
              <option value="Ditindaklanjuti" className="bg-police-card text-white">Ditindaklanjuti</option>
              <option value="Selesai" className="bg-police-card text-white">Selesai</option>
            </select>
          </div>

          {/* Category Filter */}
          <div className="flex items-center space-x-1.5 bg-police-deep px-2.5 py-1.5 rounded-lg border border-police-border">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-xs text-slate-400">Kategori:</span>
            <select
              value={filters.category}
              onChange={(e) => updateFilters({ category: e.target.value as any })}
              className="bg-transparent text-xs text-white border-none focus:ring-0 outline-none cursor-pointer font-semibold"
            >
              <option value="all" className="bg-police-card text-white">Semua Kategori</option>
              <option value="Darurat" className="bg-police-card text-white">Darurat</option>
              <option value="Keamanan/Konflik" className="bg-police-card text-white">Keamanan/Konflik</option>
              <option value="Pengaduan/Informasi" className="bg-police-card text-white">Pengaduan/Informasi</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table Content */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs font-medium text-slate-300">
          <thead className="bg-police-deep/50 text-slate-400 uppercase tracking-wider text-[10px] border-b border-police-border">
            <tr>
              <th className="py-3 px-4">Waktu</th>
              <th className="py-3 px-4">ID / Pelapor</th>
              <th className="py-3 px-4">Kategori</th>
              <th className="py-3 px-4">Lokasi Kejadian</th>
              <th className="py-3 px-4">Status Alur</th>
              <th className="py-3 px-4 text-center">Respons Rate</th>
              <th className="py-3 px-4 text-center">Dokumen</th>
              <th className="py-3 px-4 text-center">Detail</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-police-border">
            {fullyFiltered.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-slate-500 font-semibold">
                  Tidak ada laporan warga yang cocok dengan kriteria filter.
                </td>
              </tr>
            ) : (
              fullyFiltered.map((report) => (
                <tr key={report.id} className="hover:bg-police-cardHover/50 transition-colors">
                  <td className="py-3.5 px-4">
                    {new Date(report.waktu).toLocaleString('id-ID', {
                      day: 'numeric',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </td>
                  <td className="py-3.5 px-4 font-bold text-white">
                    <div>{report.id}</div>
                    <div className="text-[10px] text-slate-400 font-medium">{report.pelapor}</div>
                  </td>
                  <td className={`py-3.5 px-4 ${getKategoriStyle(report.kategori)}`}>
                    {report.kategori}
                  </td>
                  <td className="py-3.5 px-4">
                    <div>{report.desa}</div>
                    <div className="text-[10px] text-slate-400 font-semibold">{report.polsek}, {report.polres}</div>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold ${getStatusStyle(report.status)}`}>
                      {report.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-center font-bold text-white">
                    {report.waktuResponsMenit !== undefined ? `${report.waktuResponsMenit} Menit` : '-'}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    {report.multimediaUrl ? (
                      <Paperclip className="w-4 h-4 text-police-accent mx-auto" />
                    ) : (
                      <span className="text-slate-600">-</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <button
                      onClick={() => setSelectedReport(report)}
                      className="p-1 bg-police-deep hover:bg-police-cardHover text-police-accent hover:text-white rounded border border-police-border transition-all"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Detailed Report Modal */}
      {selectedReport && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-police-card border border-police-border rounded-xl w-full max-w-2xl p-6 shadow-2xl overflow-y-auto max-h-[90vh]">
            <div className="flex justify-between items-start border-b border-police-border pb-4 mb-4">
              <div>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${getStatusStyle(selectedReport.status)}`}>
                  {selectedReport.status}
                </span>
                <h3 className="text-lg font-bold text-white mt-1">Laporan Resmi {selectedReport.id}</h3>
              </div>
              <button
                onClick={() => setSelectedReport(null)}
                className="text-slate-400 hover:text-white font-bold"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs font-semibold text-slate-300">
              {/* Left Column: Details */}
              <div className="space-y-4">
                <div>
                  <span className="text-slate-500 uppercase tracking-wider block text-[10px] mb-1">Informasi Pelapor</span>
                  <div className="space-y-2 bg-police-deep/40 p-3 rounded-lg border border-police-border">
                    <div className="flex items-center space-x-2 text-white">
                      <User className="w-4 h-4 text-police-accent" />
                      <span>{selectedReport.pelapor}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-slate-400">
                      <Phone className="w-4 h-4 text-police-accent" />
                      <span>{selectedReport.noHpPelapor}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <span className="text-slate-500 uppercase tracking-wider block text-[10px] mb-1">Lokasi & Instansi</span>
                  <div className="space-y-2 bg-police-deep/40 p-3 rounded-lg border border-police-border">
                    <div className="flex items-center space-x-2 text-white">
                      <MapPin className="w-4 h-4 text-police-accent" />
                      <span>Kel. {selectedReport.desa}, {selectedReport.polsek}</span>
                    </div>
                    <div className="text-[10px] text-slate-400 pl-6 font-semibold">
                      GPS: {selectedReport.lat.toFixed(6)}, {selectedReport.lng.toFixed(6)}
                    </div>
                  </div>
                </div>

                <div>
                  <span className="text-slate-500 uppercase tracking-wider block text-[10px] mb-1">Kronologi Pengaduan</span>
                  <div className="bg-police-deep/40 p-3 rounded-lg border border-police-border">
                    <p className="text-slate-200 font-medium italic leading-relaxed">
                      "{selectedReport.deskripsi}"
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Column: Photo & Timeline */}
              <div className="space-y-4">
                {selectedReport.multimediaUrl && (
                  <div>
                    <span className="text-slate-500 uppercase tracking-wider block text-[10px] mb-1">Lampiran Foto Lapangan</span>
                    <div className="rounded-lg overflow-hidden border border-police-border bg-police-deep/30">
                      <img 
                        src={selectedReport.multimediaUrl} 
                        alt="Lampiran Kejadian" 
                        className="w-full h-40 object-cover hover:scale-105 transition-transform cursor-pointer"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <span className="text-slate-500 uppercase tracking-wider block text-[10px] mb-1">Audit Log Penanganan</span>
                  <div className="bg-police-deep/40 p-3 rounded-lg border border-police-border space-y-3">
                    <div className="flex items-start space-x-2">
                      <div className="w-2 h-2 rounded-full bg-rose-500 mt-1.5 shrink-0"></div>
                      <div>
                        <div className="text-white font-bold">Laporan Masuk via Portal Warga</div>
                        <div className="text-[10px] text-slate-500">{new Date(selectedReport.waktu).toLocaleString('id-ID')}</div>
                      </div>
                    </div>
                    {selectedReport.logTindakLanjut && selectedReport.logTindakLanjut.map((log: { waktu: string; oleh: string; catatan: string }, index: number) => (
                      <div key={index} className="flex items-start space-x-2">
                        <div className="w-2 h-2 rounded-full bg-police-accent mt-1.5 shrink-0"></div>
                        <div>
                          <div className="text-white font-bold">{log.oleh}</div>
                          <div className="text-[10px] text-slate-500">{new Date(log.waktu).toLocaleString('id-ID')}</div>
                          <p className="text-slate-300 italic mt-0.5 font-medium">"{log.catatan}"</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-police-border mt-6">
              <button
                onClick={() => setSelectedReport(null)}
                className="px-5 py-2 bg-police-accent text-police-deep font-bold rounded-lg hover:bg-police-accent/80 transition-all"
              >
                Tutup Detail
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default TrackingLaporan;
