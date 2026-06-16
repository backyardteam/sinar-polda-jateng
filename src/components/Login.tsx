import React, { useState, useEffect } from 'react';
import { useStore, Role } from '../store/useStore';
import { ShieldAlert, User, Key, ShieldCheck } from 'lucide-react';

export const Login: React.FC = () => {
  const { login, isLoading, error } = useStore();
  const [role, setRole] = useState<Role>('Polda');
  const [selectedPolres, setSelectedPolres] = useState('');
  const [selectedPolsek, setSelectedPolsek] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  // Wilayah reference fetched dynamically from backend
  const [polresOptions, setPolresOptions] = useState<string[]>([]);
  const [polsekByPolres, setPolsekByPolres] = useState<Record<string, string[]>>({});

  useEffect(() => {
    fetch('/api/wilayah')
      .then(r => r.json())
      .then(data => {
        setPolresOptions(data.polresList || []);
        setPolsekByPolres(data.polsekByPolres || {});
        // Init defaults
        const firstPolres = (data.polresList || [])[0] || '';
        const firstPolsek = (data.polsekByPolres?.[firstPolres] || [])[0] || '';
        setSelectedPolres(firstPolres);
        setSelectedPolsek(firstPolsek);
      })
      .catch(() => {});
  }, []);

  const handleRoleChange = (selectedRole: Role) => {
    setRole(selectedRole);
    // Reset scope selections
    if (selectedRole === 'Polres') {
      setSelectedPolsek('');
    }
  };

  const handlePolresChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const polres = e.target.value;
    setSelectedPolres(polres);
    if (role === 'Polsek') {
      const subsects = polsekByPolres[polres] || [];
      setSelectedPolsek(subsects[0] || '');
    }
  };

  const handlePolsekChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedPolsek(e.target.value);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) return;
    login(
      username,
      password,
      role,
      role !== 'Polda' ? selectedPolres : undefined,
      role === 'Polsek' ? selectedPolsek : undefined
    );
  };

  return (
    <div className="min-h-screen bg-police-deep flex items-center justify-center p-4 relative overflow-hidden">
      {/* Visual cyber-police background elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-police-primary/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-police-accent/5 rounded-full blur-[120px] pointer-events-none"></div>

      {/* Glassmorphic Login Card */}
      <div className="w-full max-w-md bg-police-card/90 border border-police-border rounded-2xl p-8 shadow-2xl relative z-10 backdrop-blur-md">
        {/* Crest & Title */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-16 h-16 bg-police-primary/20 rounded-2xl border border-police-gold/30 shadow-glow-gold flex items-center justify-center mb-3">
            <ShieldCheck className="w-9 h-9 text-police-gold" />
          </div>
          <h2 className="text-2xl font-black text-white tracking-widest uppercase">SINAR</h2>
          <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mt-1">
            Dashboard Komando Pimpinan Polda Jateng
          </p>
          <div className="text-[10px] text-emerald-400 font-bold border border-emerald-900/50 bg-emerald-950/20 px-2 py-0.5 rounded-full mt-2 tracking-widest">
            SECURE RBAC PROTOCOL
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-rose-950/40 text-rose-400 border border-rose-900/50 rounded-lg text-xs leading-relaxed font-bold flex items-start space-x-2">
            <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>
              Koneksi Gagal: {error}. Pastikan server backend Anda sudah aktif dengan menjalankan perintah `npm run dev`.
            </span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Role selection dropdown */}
          <div>
            <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
              Otoritas Role Pengguna
            </label>
            <div className="grid grid-cols-3 gap-2 bg-police-deep p-1 rounded-lg border border-police-border">
              {(['Polda', 'Polres', 'Polsek'] as Role[]).map((r) => (
                <button
                  type="button"
                  key={r}
                  disabled={isLoading}
                  onClick={() => handleRoleChange(r)}
                  className={`py-2 text-center rounded font-extrabold transition-all duration-200 ${
                    role === r
                      ? 'bg-police-primary text-white shadow-glow-cyan border border-police-accent/30'
                      : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* Conditional filters for Polres & Polsek based on active role choice */}
          {role !== 'Polda' && (
            <div className="space-y-3 bg-police-deep/50 p-3 rounded-lg border border-police-border">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                  Pilih Polres Sasaran
                </label>
                <select
                  value={selectedPolres}
                  disabled={isLoading}
                  onChange={handlePolresChange}
                  className="w-full bg-police-deep border border-police-border rounded-lg px-3 py-2 text-white outline-none"
                >
                  {polresOptions.map((polres) => (
                    <option key={polres} value={polres}>{polres}</option>
                  ))}
                </select>
              </div>

              {role === 'Polsek' && (
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                    Pilih Polsek Sasaran
                  </label>
                  <select
                    value={selectedPolsek}
                    disabled={isLoading}
                    onChange={handlePolsekChange}
                    className="w-full bg-police-deep border border-police-border rounded-lg px-3 py-2 text-white outline-none"
                  >
                    {(polsekByPolres[selectedPolres] || []).map((polsek) => (
                      <option key={polsek} value={polsek}>{polsek}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}

          {/* Username */}
          <div>
            <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Nama Akun / NRP
            </label>
            <div className="flex items-center space-x-2 bg-police-deep border border-police-border rounded-lg px-3 py-2 focus-within:border-police-accent transition-colors">
              <User className="w-4 h-4 text-slate-500 shrink-0" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={isLoading}
                placeholder="Masukkan nama akun / NRP"
                autoComplete="username"
                required
                className="bg-transparent text-white font-bold border-none outline-none focus:ring-0 w-full placeholder-slate-600"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Kata Sandi Komando
            </label>
            <div className="flex items-center space-x-2 bg-police-deep border border-police-border rounded-lg px-3 py-2 focus-within:border-police-accent transition-colors">
              <Key className="w-4 h-4 text-slate-500 shrink-0" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                placeholder="Masukkan kata sandi"
                autoComplete="current-password"
                required
                className="bg-transparent text-white border-none outline-none focus:ring-0 w-full placeholder-slate-600"
              />
            </div>
          </div>

          <div className="text-[10px] text-slate-500 leading-normal flex items-start space-x-1.5 pt-1">
            <ShieldAlert className="w-4 h-4 text-police-gold shrink-0 mt-0.5" />
            <span>
              Akses login terenkripsi menggunakan autentikasi tertutup Polri. Aktivitas login dicatat secara audit oleh sistem (UU ITE & SPBE Compliant).
            </span>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-police-accent text-police-deep font-black rounded-lg hover:bg-police-accent/80 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-xs tracking-widest uppercase shadow-glow-cyan border border-police-accent/30 mt-4"
          >
            {isLoading ? 'Menghubungkan Ke Pusat...' : 'Masuk ke Dashboard'}
          </button>
        </form>
      </div>
    </div>
  );
};
export default Login;
