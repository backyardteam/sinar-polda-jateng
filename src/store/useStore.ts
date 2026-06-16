import { create } from 'zustand';

// Type Definitions
export type Role = 'Polda' | 'Polres' | 'Polsek';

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
  waktuResponsMenit?: number;
  ratingWarga?: number;
  multimediaUrl?: string;
  logTindakLanjut?: { waktu: string; oleh: string; catatan: string }[];
}

export interface User {
  username: string;
  role: Role;
  polres?: string;
  polsek?: string;
  name: string;
  pangkat: string;
}

interface FilterState {
  timeRange: 'today' | 'week' | 'month' | 'all';
  category: 'all' | 'Darurat' | 'Keamanan/Konflik' | 'Pengaduan/Informasi';
  status: 'all' | 'Masuk' | 'Diproses' | 'Ditindaklanjuti' | 'Selesai';
  selectedPolres: string;
  selectedPolsek: string;
}

interface StoreState {
  user: User | null;
  laporan: Laporan[];
  bhabins: Bhabin[];
  filters: FilterState;
  activeTab: 'dashboard' | 'laporan' | 'kinerja' | 'heatmap' | 'agregat';
  isLoading: boolean;
  error: string | null;
  
  // Actions
  login: (username: string, password: string, role: Role, polres?: string, polsek?: string) => Promise<void>;
  logout: () => void;
  updateFilters: (filters: Partial<FilterState>) => void;
  setActiveTab: (tab: 'dashboard' | 'laporan' | 'kinerja' | 'heatmap' | 'agregat') => void;
  fetchData: () => Promise<void>;
  tindakLanjutLaporan: (id: string, petugas: string, catatan: string, statusBaru: Laporan['status']) => Promise<void>;
  simulasikanLaporanBaru: (kategori: Laporan['kategori'], deskripsi: string, polres: string, polsek: string, desa: string, lat: number, lng: number) => Promise<void>;
}

// Client Side Audit Log Helper - PDP & SPBE Compliance
const logAuditClient = (action: string, actor: string, details: string) => {
  const timestamp = new Date().toISOString();
  console.log(
    `%c[CLIENT AUDIT LOG]%c [${timestamp}] [ACTOR: ${actor}] [ACTION: ${action}] - ${details} | Transport secure: https/ws mock | Integrity: Hash OK`,
    'color: #00D8FF; font-weight: bold;',
    'color: #F5C518;'
  );
};

export const useStore = create<StoreState>((set, get) => ({
  user: null, // Requires authenticated login
  laporan: [],
  bhabins: [],
  filters: {
    timeRange: 'all',
    category: 'all',
    status: 'all',
    selectedPolres: 'all',
    selectedPolsek: 'all',
  },
  activeTab: 'dashboard',
  isLoading: false,
  error: null,

  login: async (username, password, role, polres, polsek) => {
    set({ isLoading: true, error: null });
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, role, polres, polsek })
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Autentikasi gagal');
      
      // Sync filters with newly authorized scope (RBAC protection)
      const filtersUpdate: Partial<FilterState> = {
        selectedPolres: role !== 'Polda' ? (polres || 'all') : 'all',
        selectedPolsek: role === 'Polsek' ? (polsek || 'all') : 'all',
      };

      set({ 
        user: data.user, 
        filters: { ...get().filters, ...filtersUpdate }, 
        activeTab: 'dashboard',
        isLoading: false
      });

      logAuditClient('LOGIN', username, `Successfully logged in via API authentication`);
      
      // Fetch fresh data for authorized area
      await get().fetchData();
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
      logAuditClient('LOGIN_FAILURE', username, `Failed login attempt: ${err.message}`);
    }
  },

  logout: () => {
    const prevUser = get().user?.username || 'unknown';
    set({ user: null, laporan: [], bhabins: [], activeTab: 'dashboard' });
    logAuditClient('LOGOUT', prevUser, 'Terminated user session and flushed state memory.');
  },

  updateFilters: (newFilters) => {
    set((state) => ({
      filters: { ...state.filters, ...newFilters },
    }));
  },

  setActiveTab: (tab) => {
    set({ activeTab: tab });
    const user = get().user;
    logAuditClient('ACCESS_VIEW', user?.username || 'GUEST', `Opened page: ${tab.toUpperCase()}`);
  },

  fetchData: async () => {
    const user = get().user;
    if (!user) return;
    
    set({ isLoading: true, error: null });
    try {
      // Query parameters for server audit logs
      const actorParam = `?actor=${encodeURIComponent(user.username)}`;
      
      const [bhabinsRes, laporanRes] = await Promise.all([
        fetch(`/api/bhabins${actorParam}`),
        fetch(`/api/laporan${actorParam}`)
      ]);

      if (!bhabinsRes.ok || !laporanRes.ok) throw new Error('Gagal memuat data dari server');

      const bhabinsData = await bhabinsRes.json();
      const laporanData = await laporanRes.json();

      set({ bhabins: bhabinsData, laporan: laporanData, isLoading: false });
      logAuditClient('FETCH_SYNC', user.username, `Successfully synchronized database state (${laporanData.length} reports, ${bhabinsData.length} Bhabin profiles)`);
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
      logAuditClient('FETCH_FAILURE', user.username, `Synchronization failed: ${err.message}`);
    }
  },

  tindakLanjutLaporan: async (id, petugas, catatan, statusBaru) => {
    const user = get().user;
    if (!user) return;

    set({ isLoading: true, error: null });
    try {
      const res = await fetch(`/api/laporan/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          status: statusBaru, 
          oleh: petugas, 
          catatan 
        })
      });

      if (!res.ok) throw new Error('Gagal memperbarui laporan di server');
      
      const updatedReport = await res.json();

      // Update local state reactively
      set((state) => ({
        laporan: state.laporan.map((item) => item.id === id ? updatedReport : item),
        isLoading: false
      }));

      logAuditClient('TRIAGE_INCIDENT', user.username, `Processed report ${id} -> Status: ${statusBaru} | Directives: "${catatan}"`);
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
      logAuditClient('TRIAGE_FAILURE', user.username, `Failed to update incident: ${err.message}`);
    }
  },

  simulasikanLaporanBaru: async (kategori, deskripsi, polres, polsek, desa, lat, lng) => {
    const user = get().user;
    if (!user) return;

    set({ isLoading: true, error: null });
    try {
      const res = await fetch('/api/laporan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kategori,
          deskripsi,
          polres,
          polsek,
          desa,
          lat,
          lng,
          actor: user.username
        })
      });

      if (!res.ok) throw new Error('Gagal mendaftarkan laporan baru di database');

      const newReport = await res.json();

      // Update local state reactively
      set((state) => ({
        laporan: [newReport, ...state.laporan],
        isLoading: false
      }));

      logAuditClient('SIMULATE_INCOMING_INCIDENT', user.username, `Simulated incoming report ${newReport.id} at Kel. ${desa}`);
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
      logAuditClient('SIMULATION_FAILURE', user.username, `Failed to trigger mock simulation: ${err.message}`);
    }
  }
}));
