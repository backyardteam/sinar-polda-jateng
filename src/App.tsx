import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { useStore } from './store/useStore';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { KPICards } from './components/KPICards';
import { Heatmap } from './components/Heatmap';
import { EskalasiPanel } from './components/EskalasiPanel';
import { RankingAnggota } from './components/RankingAnggota';
import { TrackingLaporan } from './components/TrackingLaporan';
import { TrenChart } from './components/TrenChart';
import { LaporanAgregat } from './components/LaporanAgregat';
import { Login } from './components/Login';

// Layout component wrapping authenticated pages
const DashboardLayout: React.FC = () => {
  const { activeTab, fetchData } = useStore();

  React.useEffect(() => {
    // Initial fetch of database records
    fetchData();

    // Setup periodic database synchronization (polling)
    const interval = setInterval(() => {
      fetchData();
    }, 15000);

    return () => clearInterval(interval);
  }, [fetchData]);

  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <div className="space-y-6">
            {/* Baris 1: 4 KPI Cards */}
            <KPICards />

            {/* Baris 2: Peta Heatmap (70% lebar) + Panel Alert Eskalasi (30% lebar) */}
            <div className="grid grid-cols-1 lg:grid-cols-10 gap-6">
              <div className="lg:col-span-7">
                <Heatmap />
              </div>
              <div className="lg:col-span-3">
                <EskalasiPanel />
              </div>
            </div>

            {/* Baris 3: Panel Kinerja Anggota (Top 5) */}
            <RankingAnggota limit={5} />

            {/* Baris 4: Tracking Status Laporan (Tabel dengan filter) */}
            <TrackingLaporan />

            {/* Baris 5: Analisis Tren (Grafik garis) */}
            <TrenChart />
          </div>
        );
      case 'laporan':
        return <TrackingLaporan />;
      case 'kinerja':
        return <RankingAnggota />;
      case 'heatmap':
        return <Heatmap />;
      case 'agregat':
        return <LaporanAgregat />;
      default:
        return <div className="text-white text-center py-12">Halaman tidak ditemukan.</div>;
    }
  };

  return (
    <div className="flex bg-police-deep min-h-screen text-slate-100 font-sans">
      {/* Sidebar Kiri */}
      <Sidebar />

      {/* Main Body */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header Atas */}
        <Header />
        
        {/* Halaman Dashboard Utama */}
        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          {renderActiveView()}
        </main>
      </div>
    </div>
  );
};

// Route protection for RBAC compliance
const ProtectedRoute: React.FC = () => {
  const { user } = useStore();
  return user ? <Outlet /> : <Navigate to="/login" replace />;
};

const PublicRoute: React.FC = () => {
  const { user } = useStore();
  return !user ? <Outlet /> : <Navigate to="/" replace />;
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<Login />} />
        </Route>

        {/* Protected Routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<DashboardLayout />} />
        </Route>

        {/* Catch-all redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
