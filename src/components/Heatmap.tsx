import React, { useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import { useStore, Laporan } from '../store/useStore';
import { Flame, Calendar, Filter } from 'lucide-react';
import L from 'leaflet';

// Fix Leaflet marker icons issues in React using CDN paths
const markerIcon2x = 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png';
const markerIcon = 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png';
const markerShadow = 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

// Map panning/zooming controller
const MapController: React.FC<{ center: [number, number]; zoom: number }> = ({ center, zoom }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
};

export const Heatmap: React.FC = () => {
  const { laporan, filters, updateFilters } = useStore();

  // 1. Apply Region Filter (RBAC)
  const regionFiltered = laporan.filter((item) => {
    if (filters.selectedPolres !== 'all' && item.polres !== filters.selectedPolres) return false;
    if (filters.selectedPolsek !== 'all' && item.polsek !== filters.selectedPolsek) return false;
    return true;
  });

  // 2. Apply Time Filter
  const now = Date.now();
  const timeFiltered = regionFiltered.filter((item) => {
    const itemTime = new Date(item.waktu).getTime();
    if (filters.timeRange === 'today') return now - itemTime <= 24 * 60 * 60 * 1000;
    if (filters.timeRange === 'week') return now - itemTime <= 7 * 24 * 60 * 60 * 1000;
    if (filters.timeRange === 'month') return now - itemTime <= 30 * 24 * 60 * 60 * 1000;
    return true; // 'all'
  });

  // 3. Apply Category Filter
  const fullyFiltered = timeFiltered.filter((item) => {
    if (filters.category !== 'all' && item.kategori !== filters.category) return false;
    return true;
  });

  // Group reports by Village/Desa coordinates to construct Heat Points
  interface HeatPoint {
    id: string;
    desa: string;
    polsek: string;
    polres: string;
    lat: number;
    lng: number;
    count: number;
    reports: Laporan[];
  }

  const heatPointsMap: Record<string, HeatPoint> = {};

  fullyFiltered.forEach((report) => {
    const key = `${report.lat.toFixed(4)}_${report.lng.toFixed(4)}`;
    if (!heatPointsMap[key]) {
      heatPointsMap[key] = {
        id: report.id,
        desa: report.desa,
        polsek: report.polsek,
        polres: report.polres,
        lat: report.lat,
        lng: report.lng,
        count: 0,
        reports: [],
      };
    }
    heatPointsMap[key].count += 1;
    heatPointsMap[key].reports.push(report);
  });

  const heatPoints = Object.values(heatPointsMap);

  // Dynamic Map Centering based on filters
  let mapCenter: [number, number] = [-7.3, 110.6]; // Central Java default
  let mapZoom = 9;

  if (filters.selectedPolres === 'Polres Semarang') {
    mapCenter = [-7.0620, 110.4280];
    mapZoom = 12;
  } else if (filters.selectedPolres === 'Polres Surakarta') {
    mapCenter = [-7.5500, 110.8100];
    mapZoom = 13;
  }

  if (filters.selectedPolsek === 'Polsek Banyumanik') {
    mapCenter = [-7.0650, 110.4250];
    mapZoom = 14;
  } else if (filters.selectedPolsek === 'Polsek Tembalang') {
    mapCenter = [-7.0505, 110.4385];
    mapZoom = 14;
  } else if (filters.selectedPolsek === 'Polsek Laweyan') {
    mapCenter = [-7.5680, 110.8050];
    mapZoom = 14;
  } else if (filters.selectedPolsek === 'Polsek Banjarsari') {
    mapCenter = [-7.5380, 110.8200];
    mapZoom = 14;
  }

  // Get color based on reports density
  const getMarkerColor = (count: number) => {
    if (count >= 4) return '#EF4444'; // Red for high density
    if (count >= 2) return '#F59E0B'; // Orange for moderate density
    return '#EAB308'; // Yellow for low density
  };

  return (
    <div className="bg-police-card border border-police-border rounded-xl p-5 shadow-lg flex flex-col h-[520px]">
      {/* Map Header with Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-police-border mb-4 gap-3">
        <div className="flex items-center space-x-2">
          <Flame className="w-5 h-5 text-police-gold" />
          <h3 className="font-bold text-white text-base">Sebaran Heatmap Laporan Warga</h3>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Time Filter */}
          <div className="flex items-center space-x-1.5 bg-police-deep px-2.5 py-1 rounded-lg border border-police-border">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={filters.timeRange}
              onChange={(e) => updateFilters({ timeRange: e.target.value as any })}
              className="bg-transparent text-xs text-white border-none focus:ring-0 outline-none cursor-pointer font-medium"
            >
              <option value="all" className="bg-police-card text-white">Semua Waktu</option>
              <option value="today" className="bg-police-card text-white">Hari Ini</option>
              <option value="week" className="bg-police-card text-white">Minggu Ini</option>
              <option value="month" className="bg-police-card text-white">Bulan Ini</option>
            </select>
          </div>

          {/* Category Filter */}
          <div className="flex items-center space-x-1.5 bg-police-deep px-2.5 py-1 rounded-lg border border-police-border">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={filters.category}
              onChange={(e) => updateFilters({ category: e.target.value as any })}
              className="bg-transparent text-xs text-white border-none focus:ring-0 outline-none cursor-pointer font-medium"
            >
              <option value="all" className="bg-police-card text-white">Semua Kategori</option>
              <option value="Darurat" className="bg-police-card text-white">Darurat</option>
              <option value="Keamanan/Konflik" className="bg-police-card text-white">Keamanan/Konflik</option>
              <option value="Pengaduan/Informasi" className="bg-police-card text-white">Pengaduan/Informasi</option>
            </select>
          </div>
        </div>
      </div>

      {/* Map Content Container */}
      <div className="flex-grow rounded-lg overflow-hidden border border-police-border dark-map relative z-10">
        <MapContainer 
          center={mapCenter} 
          zoom={mapZoom} 
          scrollWheelZoom={true}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapController center={mapCenter} zoom={mapZoom} />

          {/* Render Heat Point Circles */}
          {heatPoints.map((point) => {
            const color = getMarkerColor(point.count);
            const radius = 12 + point.count * 4;
            
            const countDarurat = point.reports.filter((r) => r.kategori === 'Darurat').length;
            const countKonflik = point.reports.filter((r) => r.kategori === 'Keamanan/Konflik').length;
            const countAduan = point.reports.filter((r) => r.kategori === 'Pengaduan/Informasi').length;

            return (
              <CircleMarker
                key={point.id}
                center={[point.lat, point.lng]}
                radius={radius}
                fillColor={color}
                color={color}
                weight={2}
                opacity={0.8}
                fillOpacity={0.4}
                className="animate-pulse"
              >
                <Popup>
                  <div className="text-xs p-1">
                    <h4 className="font-bold text-police-accent text-sm border-b border-police-border pb-1 mb-1">
                      Desa {point.desa}
                    </h4>
                    <p className="text-slate-400 font-semibold mb-1">
                      {point.polsek}, {point.polres}
                    </p>
                    <div className="space-y-1 font-medium text-slate-200">
                      <div className="flex justify-between">
                        <span>Total Laporan:</span>
                        <span className="font-bold text-white">{point.count}</span>
                      </div>
                      <div className="pl-2 border-l border-police-border">
                        <div className="flex justify-between text-police-danger">
                          <span>• Darurat:</span>
                          <span>{countDarurat}</span>
                        </div>
                        <div className="flex justify-between text-police-warning">
                          <span>• Konflik:</span>
                          <span>{countKonflik}</span>
                        </div>
                        <div className="flex justify-between text-police-accent">
                          <span>• Pengaduan:</span>
                          <span>{countAduan}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </Popup>
              </CircleMarker>
            );
          })}
        </MapContainer>
      </div>
    </div>
  );
};
export default Heatmap;
