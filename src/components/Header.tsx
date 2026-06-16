import React, { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { MapPin, Plus, ShieldAlert } from 'lucide-react';

export const Header: React.FC = () => {
  const { user, filters, updateFilters, activeTab, simulasikanLaporanBaru, laporan } = useStore();
  const [showSimulateModal, setShowSimulateModal] = useState(false);
  const [simKategori, setSimKategori] = useState<'Darurat' | 'Keamanan/Konflik' | 'Pengaduan/Informasi'>('Darurat');
  const [simDeskripsi, setSimDeskripsi] = useState('');
  const [simPolres, setSimPolres] = useState('');
  const [simPolsek, setSimPolsek] = useState('');
  const [simDesa, setSimDesa] = useState('');

  // Wilayah data fetched dynamically from backend (no hardcoding)
  const [polresOptions, setPolresOptions] = useState<string[]>([]);
  const [polsekByPolres, setPolsekByPolres] = useState<Record<string, string[]>>({});
  const [desaByPolsek, setDesaByPolsek] = useState<Record<string, string[]>>({});

  useEffect(() => {
    fetch('/api/wilayah')
      .then(r => r.json())
      .then(data => {
        setPolresOptions(data.polresList || []);
        setPolsekByPolres(data.polsekByPolres || {});
        setDesaByPolsek(data.desaByPolsek || {});
        // Set default selections for simulate modal
        const firstPolres = (data.polresList || [])[0] || '';
        const firstPolsek = (data.polsekByPolres?.[firstPolres] || [])[0] || '';
        const firstDesa = (data.desaByPolsek?.[firstPolsek] || [])[0] || '';
        setSimPolres(firstPolres);
        setSimPolsek(firstPolsek);
        setSimDesa(firstDesa);
      })
      .catch(() => {
        // Silently handle — user will see empty dropdowns
      });
  }, []);

  const getPageTitle = () => {
    switch (activeTab) {
      case 'dashboard':
        return 'Dashboard Monitoring Utama';
      case 'laporan':
        return 'Tracking Status Laporan';
      case 'kinerja':
        return 'Kinerja Anggota Bhabinkamtibmas';
      case 'heatmap':
        return 'Peta Sebaran Heatmap';
      case 'agregat':
        return 'Laporan & Rekapitulasi Agregat';
      default:
        return 'SINAR Dashboard';
    }
  };

  const handlePolresChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selected = e.target.value;
    updateFilters({ 
      selectedPolres: selected,
      selectedPolsek: 'all' // reset Polsek when Polres changes
    });
  };

  const handlePolsekChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    updateFilters({ selectedPolsek: e.target.value });
  };

  const handleSimulateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!simDeskripsi || !simPolres || !simPolsek || !simDesa) return;

    // Derive coordinates from existing laporan for the same polsek/desa
    let lat = -7.3;
    let lng = 110.6;
    const match = laporan.find(l => l.polsek === simPolsek && l.desa === simDesa);
    if (match) {
      lat = match.lat;
      lng = match.lng;
    } else {
      // Fallback approximate center per polres
      const matchPolres = laporan.find(l => l.polres === simPolres);
      if (matchPolres) { lat = matchPolres.lat; lng = matchPolres.lng; }
    }

    simulasikanLaporanBaru(simKategori, simDeskripsi, simPolres, simPolsek, simDesa, lat, lng);
    setShowSimulateModal(false);
    setSimDeskripsi('');
  };

  const handlePolresSimChange = (val: string) => {
    setSimPolres(val);
    const subsects = polsekByPolres[val] || [];
    const firstPolsek = subsects[0] || '';
    setSimPolsek(firstPolsek);
    setSimDesa(desaByPolsek[firstPolsek]?.[0] || '');
  };

  const handlePolsekSimChange = (val: string) => {
    setSimPolsek(val);
    setSimDesa(desaByPolsek[val]?.[0] || '');
  };

  return (
    <header className="bg-police-card border-b border-police-border px-6 py-4 flex items-center justify-between sticky top-0 z-30 shadow-md">
      <div>
        <h2 className="text-xl font-bold text-white tracking-wide">{getPageTitle()}</h2>
        <p className="text-xs text-slate-400">Polda Jawa Tengah - Komando Pengendalian Bhabinkamtibmas</p>
      </div>

      <div className="flex items-center space-x-4">
        {/* Role-based Region Filtering */}
        <div className="flex items-center space-x-2 bg-police-deep px-3 py-1.5 rounded-lg border border-police-border">
          <MapPin className="w-4 h-4 text-police-accent" />
          <span className="text-xs text-slate-400 font-medium">Wilayah:</span>

          {/* Polres Dropdown */}
          {user?.role === 'Polda' ? (
            <select
              value={filters.selectedPolres}
              onChange={handlePolresChange}
              className="bg-transparent text-xs text-white border-none focus:ring-0 cursor-pointer outline-none font-semibold"
            >
              <option value="all" className="bg-police-card text-white">Semua Polres</option>
              {polresOptions.map((polres) => (
                <option key={polres} value={polres} className="bg-police-card text-white">
                  {polres}
                </option>
              ))}
            </select>
          ) : (
            <span className="text-xs text-white font-semibold">{user?.polres}</span>
          )}

          {/* Separator */}
          <span className="text-slate-600 text-xs">/</span>

          {/* Polsek Dropdown */}
          {user?.role === 'Polda' || user?.role === 'Polres' ? (
            <select
              value={filters.selectedPolsek}
              onChange={handlePolsekChange}
              disabled={user?.role === 'Polda' && filters.selectedPolres === 'all'}
              className="bg-transparent text-xs text-white border-none focus:ring-0 cursor-pointer outline-none font-semibold disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <option value="all" className="bg-police-card text-white">Semua Polsek</option>
              {filters.selectedPolres !== 'all' &&
                (polsekByPolres[user?.role === 'Polres' ? (user.polres || '') : filters.selectedPolres] || []).map((polsek) => (
                  <option key={polsek} value={polsek} className="bg-police-card text-white">
                    {polsek}
                  </option>
                ))}
            </select>
          ) : (
            <span className="text-xs text-white font-semibold">{user?.polsek}</span>
          )}
        </div>

        {/* Simulasi Baru Button */}
        <button
          onClick={() => setShowSimulateModal(true)}
          className="flex items-center space-x-1 px-3 py-1.5 bg-police-accent/15 hover:bg-police-accent/30 text-police-accent border border-police-accent/30 rounded-lg text-xs font-bold transition-all duration-200"
        >
          <Plus className="w-4 h-4" />
          <span>Simulasi Laporan Baru</span>
        </button>

        {/* Security and SPBE Badge */}
        <div className="flex items-center space-x-1.5 px-2.5 py-1 bg-emerald-950/30 text-emerald-400 border border-emerald-900/40 rounded-full text-[10px] font-semibold tracking-wider">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></div>
          <span>PDP & SPBE SECURE</span>
        </div>
      </div>

      {/* Simulasi Laporan Baru Modal */}
      {showSimulateModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 backdrop-blur-sm animate-fade-in">
          <div className="bg-police-card border border-police-border rounded-xl w-full max-w-md p-6 shadow-2xl">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2 bg-police-accent/10 rounded-lg border border-police-accent/20">
                <ShieldAlert className="w-6 h-6 text-police-accent" />
              </div>
              <h3 className="text-lg font-bold text-white">Simulasikan Laporan Masuk</h3>
            </div>

            <form onSubmit={handleSimulateSubmit} className="space-y-4 text-sm">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Kategori Laporan</label>
                <select
                  value={simKategori}
                  onChange={(e) => setSimKategori(e.target.value as any)}
                  className="w-full bg-police-deep border border-police-border rounded-lg px-3 py-2 text-white outline-none focus:border-police-accent"
                >
                  <option value="Darurat">Darurat (Eskalasi 15/30/60 Menit)</option>
                  <option value="Keamanan/Konflik">Keamanan/Konflik (Eskalasi 2/6/12 Jam)</option>
                  <option value="Pengaduan/Informasi">Pengaduan/Informasi (Eskalasi 6/24/48 Jam)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Polres</label>
                  <select
                    value={simPolres}
                    onChange={(e) => handlePolresSimChange(e.target.value)}
                    className="w-full bg-police-deep border border-police-border rounded-lg px-3 py-2 text-white outline-none focus:border-police-accent"
                  >
                    {polresOptions.map((polres) => (
                      <option key={polres} value={polres}>{polres}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Polsek</label>
                  <select
                    value={simPolsek}
                    onChange={(e) => handlePolsekSimChange(e.target.value)}
                    className="w-full bg-police-deep border border-police-border rounded-lg px-3 py-2 text-white outline-none focus:border-police-accent"
                  >
                    {(polsekByPolres[simPolres] || []).map((polsek) => (
                      <option key={polsek} value={polsek}>{polsek}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Desa/Kelurahan</label>
                <select
                  value={simDesa}
                  onChange={(e) => setSimDesa(e.target.value)}
                  className="w-full bg-police-deep border border-police-border rounded-lg px-3 py-2 text-white outline-none focus:border-police-accent"
                >
                  {(desaByPolsek[simPolsek] || []).map((desa) => (
                    <option key={desa} value={desa}>{desa}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Deskripsi Kejadian</label>
                <textarea
                  value={simDeskripsi}
                  onChange={(e) => setSimDeskripsi(e.target.value)}
                  placeholder="Ketik keterangan kejadian di sini..."
                  rows={3}
                  className="w-full bg-police-deep border border-police-border rounded-lg px-3 py-2 text-white placeholder-slate-500 outline-none focus:border-police-accent resize-none"
                  required
                />
              </div>

              <div className="flex space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSimulateModal(false)}
                  className="w-1/2 py-2 border border-police-border rounded-lg text-slate-400 hover:text-white hover:bg-police-cardHover transition-all text-xs font-bold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-2 bg-police-accent text-police-deep rounded-lg hover:bg-police-accent/80 transition-all text-xs font-bold"
                >
                  Kirim Laporan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </header>
  );
};
export default Header;
