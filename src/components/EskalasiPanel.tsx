import React, { useState, useEffect } from 'react';
import { useStore, Laporan } from '../store/useStore';
import { ShieldAlert, Clock, CheckCircle2, ChevronRight } from 'lucide-react';

// Escalation helper logic
export interface EscalationInfo {
  isEscalated: boolean;
  level: 'Polsek' | 'Polres' | 'Polda' | null;
  waktuLewatMenit: number;
  batasWaktuMenit: number;
}

export function getEscalationStatus(report: Laporan): EscalationInfo {
  if (report.status === 'Selesai' || report.status === 'Ditindaklanjuti') {
    return { isEscalated: false, level: null, waktuLewatMenit: 0, batasWaktuMenit: 0 };
  }

  const elapsedMs = Date.now() - new Date(report.waktu).getTime();
  const elapsedMins = Math.floor(elapsedMs / (60 * 1000));

  let limitPolsek = 0;
  let limitPolres = 0;
  let limitPolda = 0;

  if (report.kategori === 'Darurat') {
    limitPolsek = 15;
    limitPolres = 30;
    limitPolda = 60;
  } else if (report.kategori === 'Keamanan/Konflik') {
    limitPolsek = 120; // 2 jam
    limitPolres = 360; // 6 jam
    limitPolda = 720; // 12 jam
  } else {
    limitPolsek = 360; // 6 jam
    limitPolres = 1440; // 24 jam
    limitPolda = 2880; // 48 jam
  }

  let level: 'Polsek' | 'Polres' | 'Polda' | null = null;
  let limit = 0;

  if (elapsedMins >= limitPolda) {
    level = 'Polda';
    limit = limitPolda;
  } else if (elapsedMins >= limitPolres) {
    level = 'Polres';
    limit = limitPolres;
  } else if (elapsedMins >= limitPolsek) {
    level = 'Polsek';
    limit = limitPolsek;
  }

  return {
    isEscalated: level !== null,
    level,
    waktuLewatMenit: elapsedMins - limit,
    batasWaktuMenit: limit
  };
}

export const EskalasiPanel: React.FC = () => {
  const { laporan, user, tindakLanjutLaporan } = useStore();
  const [selectedReport, setSelectedReport] = useState<Laporan | null>(null);
  const [catatan, setCatatan] = useState('');
  const [statusBaru, setStatusBaru] = useState<Laporan['status']>('Diproses');
  const [, setTick] = useState(0); // For forcing re-render every minute

  // Polling to keep timestamps and escalation checks updated in real-time
  useEffect(() => {
    const timer = setInterval(() => {
      setTick((t) => t + 1);
    }, 15000); // Check every 15s for high precision
    return () => clearInterval(timer);
  }, []);

  // Filter reports that are active & escalated, and belong to the user's role scope (RBAC)
  const escalatedReports = laporan
    .map((r) => ({ report: r, esc: getEscalationStatus(r) }))
    .filter(({ report, esc }) => {
      if (!esc.isEscalated) return false;

      // Role check:
      if (user?.role === 'Polres' && report.polres !== user.polres) return false;
      if (user?.role === 'Polsek' && report.polsek !== user.polsek) return false;

      // Show level according to hierarchy authority:
      // Polda sees all. Polres sees level Polres & Polsek. Polsek sees only level Polsek.
      if (user?.role === 'Polres' && esc.level === 'Polda') return false;
      if (user?.role === 'Polsek' && esc.level !== 'Polsek') return false;

      return true;
    })
    .sort((a, b) => new Date(b.report.waktu).getTime() - new Date(a.report.waktu).getTime());

  const handleTindakLanjut = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReport || !catatan) return;

    tindakLanjutLaporan(
      selectedReport.id,
      user?.name || 'Petugas Operator',
      catatan,
      statusBaru
    );
    setSelectedReport(null);
    setCatatan('');
  };

  const getLevelColor = (level: 'Polsek' | 'Polres' | 'Polda' | null) => {
    if (level === 'Polda') return 'bg-rose-950/60 text-rose-400 border-rose-900/60 shadow-glow-danger';
    if (level === 'Polres') return 'bg-amber-950/40 text-amber-400 border-amber-900/60';
    return 'bg-blue-950/40 text-blue-400 border-blue-900/60';
  };

  return (
    <div className="bg-police-card border border-police-border rounded-xl p-5 shadow-lg flex flex-col h-[520px]">
      <div className="flex items-center space-x-2 border-b border-police-border pb-4 mb-4">
        <ShieldAlert className="w-5 h-5 text-police-danger animate-pulse" />
        <h3 className="font-bold text-white text-base">Eskalasi Alur Komando ({escalatedReports.length})</h3>
      </div>

      {escalatedReports.length === 0 ? (
        <div className="flex-grow flex flex-col items-center justify-center text-center p-6 bg-police-deep/20 rounded-lg border border-dashed border-police-border">
          <CheckCircle2 className="w-12 h-12 text-emerald-500 mb-3 opacity-60" />
          <p className="text-sm font-semibold text-slate-300">Semua Laporan Terkendali</p>
          <p className="text-xs text-slate-500 mt-1">Belum ada aduan warga yang melewati batas waktu respon.</p>
        </div>
      ) : (
        <div className="flex-grow overflow-y-auto space-y-3 pr-1">
          {escalatedReports.map(({ report, esc }) => (
            <div
              key={report.id}
              onClick={() => setSelectedReport(report)}
              className={`p-3 rounded-lg border transition-all cursor-pointer flex justify-between items-center ${
                selectedReport?.id === report.id
                  ? 'bg-police-cardHover border-police-accent'
                  : 'bg-police-deep/60 border-police-border hover:border-slate-700'
              }`}
            >
              <div className="space-y-1 max-w-[80%]">
                <div className="flex items-center space-x-2">
                  <span className={`text-[10px] px-2 py-0.5 font-bold rounded border uppercase ${getLevelColor(esc.level)}`}>
                    Eskalasi: {esc.level}
                  </span>
                  <span className="text-[10px] text-slate-400 font-bold">{report.id}</span>
                </div>
                <p className="text-xs font-bold text-white truncate">{report.deskripsi}</p>
                <div className="flex items-center space-x-2 text-[10px] text-slate-400">
                  <Clock className="w-3.5 h-3.5 text-police-danger" />
                  <span>Lewat: <strong className="text-police-danger">{esc.waktuLewatMenit} m</strong></span>
                  <span>•</span>
                  <span>{report.polsek}</span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-500" />
            </div>
          ))}
        </div>
      )}

      {/* Tindak Lanjut Modal Overlay */}
      {selectedReport && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-police-card border border-police-border rounded-xl w-full max-w-md p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-2 flex items-center space-x-2">
              <ShieldAlert className="w-5 h-5 text-police-accent" />
              <span>Intervensi Pimpinan: {selectedReport.id}</span>
            </h3>
            <p className="text-xs text-slate-400 mb-4 font-medium">
              Pelapor: {selectedReport.pelapor} ({selectedReport.noHpPelapor}) | Lokasi: {selectedReport.desa}, {selectedReport.polsek}
            </p>

            <div className="bg-police-deep/50 p-3 rounded-lg border border-police-border mb-4">
              <span className="text-xs font-semibold text-police-gold block mb-1">Kronologi Kejadian:</span>
              <p className="text-xs text-slate-300 italic">{selectedReport.deskripsi}</p>
            </div>

            <form onSubmit={handleTindakLanjut} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Ubah Status</label>
                <select
                  value={statusBaru}
                  onChange={(e) => setStatusBaru(e.target.value as any)}
                  className="w-full bg-police-deep border border-police-border rounded-lg px-3 py-2 text-white text-xs outline-none"
                >
                  <option value="Diproses">Diproses (Mulai penanganan)</option>
                  <option value="Ditindaklanjuti">Ditindaklanjuti (Mediasi / Intervensi Fisik)</option>
                  <option value="Selesai">Selesai (Kasus ditutup)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Arahan / Disposisi Pimpinan</label>
                <textarea
                  value={catatan}
                  onChange={(e) => setCatatan(e.target.value)}
                  placeholder="Ketik disposisi resmi pimpinan untuk Bhabinkamtibmas..."
                  rows={3}
                  className="w-full bg-police-deep border border-police-border rounded-lg px-3 py-2 text-white text-xs outline-none resize-none"
                  required
                />
              </div>

              <div className="flex space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedReport(null)}
                  className="w-1/2 py-2 border border-police-border rounded-lg text-slate-400 hover:text-white hover:bg-police-cardHover text-xs font-bold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-2 bg-police-accent text-police-deep rounded-lg hover:bg-police-accent/80 text-xs font-bold"
                >
                  Kirim Perintah Disposisi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default EskalasiPanel;
