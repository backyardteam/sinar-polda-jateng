import React from 'react';
import { useStore } from '../store/useStore';
import { 
  LayoutDashboard, 
  FileText, 
  Award, 
  Map, 
  FileSpreadsheet, 
  LogOut,
  Shield
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { activeTab, setActiveTab, logout, user } = useStore();

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard Utama', icon: LayoutDashboard },
    { id: 'laporan', label: 'Tracking Laporan', icon: FileText },
    { id: 'kinerja', label: 'Kinerja Anggota', icon: Award },
    { id: 'heatmap', label: 'Peta Heatmap', icon: Map },
    { id: 'agregat', label: 'Laporan Agregat', icon: FileSpreadsheet },
  ] as const;

  return (
    <aside className="w-64 bg-police-card border-r border-police-border flex flex-col justify-between h-screen sticky top-0">
      <div>
        {/* Branding Area */}
        <div className="p-6 border-b border-police-border flex items-center space-x-3">
          <div className="p-2 bg-police-primary/20 rounded-lg border border-police-accent/30 shadow-glow-cyan">
            <Shield className="w-8 h-8 text-police-accent" />
          </div>
          <div>
            <h1 className="font-extrabold text-lg text-white tracking-wider">SINAR</h1>
            <p className="text-xs text-slate-400 font-semibold">Sistem Bhabinkamtibmas</p>
          </div>
        </div>

        {/* Navigation Area */}
        <nav className="mt-6 px-3 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-police-primary/30 text-police-accent border-l-4 border-police-accent shadow-glow-cyan'
                    : 'text-slate-400 hover:bg-police-cardHover hover:text-slate-100'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-police-accent' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* User Info & Logout Button */}
      <div className="p-4 border-t border-police-border bg-police-deep/50">
        {user && (
          <div className="mb-4 px-2">
            <div className="text-xs font-semibold text-police-gold uppercase tracking-wider mb-0.5">
              Role: {user.role}
            </div>
            <div className="text-sm font-bold text-white truncate">{user.name}</div>
            <div className="text-xs text-slate-400 truncate">{user.pangkat}</div>
          </div>
        )}
        <button
          onClick={logout}
          className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 bg-rose-950/30 hover:bg-rose-900/40 text-rose-400 hover:text-rose-200 border border-rose-900/50 rounded-lg text-sm font-semibold transition-all duration-200"
        >
          <LogOut className="w-4 h-4" />
          <span>Keluar Sistem</span>
        </button>
      </div>
    </aside>
  );
};
export default Sidebar;
