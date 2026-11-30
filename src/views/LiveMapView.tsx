import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Navigation,
  Pause,
  Phone,
  Play,
  Search,
  Truck,
  X,
} from 'lucide-react';
import type {
  Customer,
  Driver,
  DriverMapStatus,
  Vehicle,
  VisitPlan,
} from '../types/cyroute';
import { filterDrivers, formatFreshness } from '../utils/cyrouteLogic';
import { LiveFleetMap } from '../components/LiveFleetMap';
import {
  DriverMapStatusBadge,
  ShiftStatusBadge,
  VisitStatusBadge,
} from '../components/StatusBadge';

interface LiveMapViewProps {
  companyId: string;
  todayDate: string;
  drivers: Driver[];
  customers: Customer[];
  visits: VisitPlan[];
  customersById: Record<string, Customer>;
  vehiclesById: Record<string, Vehicle>;
  selectedDriverId: string | null;
  onSelectDriver: (id: string | null) => void;
  onInspectDriver: (driverId: string) => void;
  simulationRunning: boolean;
  onToggleSimulation: () => void;
}

const FILTER_OPTIONS: Array<DriverMapStatus | 'Tümü'> = [
  'Tümü',
  'Aktif',
  'Bekliyor',
  'Çevrimdışı',
];

export function LiveMapView({
  companyId,
  todayDate,
  drivers,
  customers,
  visits,
  customersById,
  vehiclesById,
  selectedDriverId,
  onSelectDriver,
  onInspectDriver,
  simulationRunning,
  onToggleSimulation,
}: LiveMapViewProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<DriverMapStatus | 'Tümü'>('Tümü');
  const [drawerTab, setDrawerTab] = useState<'visits' | 'deliveries'>('visits');

  const platesByVehicleId = Object.fromEntries(
    Object.values(vehiclesById).map((v) => [v.id, v.plate])
  );

  const filteredDrivers = filterDrivers(drivers, search, statusFilter, platesByVehicleId);
  const selectedDriver = drivers.find((d) => d.id === selectedDriverId) ?? null;

  const selectedVehicle =
    selectedDriver?.vehicleId ? vehiclesById[selectedDriver.vehicleId] : undefined;

  const selectedDriverTodayVisits = selectedDriver
    ? visits
        .filter((v) => v.driverId === selectedDriver.id && v.date === todayDate)
        .sort((a, b) => a.plannedTime.localeCompare(b.plannedTime))
    : [];

  return (
    <div className="flex flex-col lg:flex-row gap-4 lg:h-[calc(100vh-112px)] lg:min-h-[560px]">
      {/* Left Compact Driver List Panel */}
      <section
        aria-label="Şoför konum listesi"
        className="w-full lg:w-[276px] shrink-0 bg-white border border-slate-200 rounded-xl flex flex-col overflow-hidden"
      >
        <div className="p-3 border-b border-slate-200 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-900">
              Saha Ekibi ({filteredDrivers.length})
            </span>
            <button
              type="button"
              onClick={onToggleSimulation}
              className={`h-7 px-2.5 rounded-md border text-[11px] font-medium inline-flex items-center gap-1.5 transition-colors ${
                simulationRunning
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {simulationRunning ? (
                <>
                  <Pause className="w-3 h-3" aria-hidden="true" />
                  <span>Canlı Akış Açık</span>
                </>
              ) : (
                <>
                  <Play className="w-3 h-3" aria-hidden="true" />
                  <span>Canlı Akış</span>
                </>
              )}
            </button>
          </div>

          <div className="relative">
            <Search
              className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Şoför, plaka veya bölge ara..."
              aria-label="Şoför veya plaka ara"
              className="w-full h-8 pl-8 pr-3 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-0.5 p-1 bg-slate-100 rounded-lg">
            {FILTER_OPTIONS.map((option) => {
              const active = statusFilter === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => setStatusFilter(option)}
                  className={`flex-1 py-1 px-1 text-[10.5px] font-medium rounded-md transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 max-h-[300px] lg:max-h-none">
          {filteredDrivers.length === 0 ? (
            <div className="p-6 text-center space-y-2">
              <p className="text-xs text-slate-500">Filtreye uygun şoför bulunamadı.</p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setStatusFilter('Tümü');
                }}
                className="text-xs font-medium text-orange-600 hover:text-orange-700"
              >
                Filtreleri Temizle
              </button>
            </div>
          ) : (
            filteredDrivers.map((driver) => {
              const isSelected = driver.id === selectedDriverId;
              const vehicle = driver.vehicleId ? vehiclesById[driver.vehicleId] : undefined;
              const freshness = formatFreshness(driver.lastLocationMinutesAgo);

              return (
                <button
                  key={driver.id}
                  type="button"
                  onClick={() => onSelectDriver(isSelected ? null : driver.id)}
                  className={`w-full text-left px-3.5 py-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-orange-500 ${
                    isSelected ? 'bg-orange-50/70' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className="w-8 h-8 rounded-full text-white text-[11px] font-semibold flex items-center justify-center shrink-0"
                        style={{ backgroundColor: driver.avatarColor }}
                      >
                        {driver.initials}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-900 truncate">
                          {driver.name}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">
                          {driver.lastLocationLabel}
                        </div>
                      </div>
                    </div>
                    <DriverMapStatusBadge status={driver.mapStatus} />
                  </div>

                  <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                    <span className="inline-flex items-center gap-1 font-mono">
                      <Truck className="w-3 h-3 text-slate-400" aria-hidden="true" />
                      {vehicle ? vehicle.plate : 'Araç yok'}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 tabular-nums ${
                        freshness.isStale ? 'text-red-600 font-medium' : 'text-slate-500'
                      }`}
                    >
                      <Clock className="w-3 h-3" aria-hidden="true" />
                      {freshness.label}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </section>

      {/* Wide Map Area */}
      <section aria-label="Canlı harita alanı" className="flex-1 min-w-0">
        <LiveFleetMap
          companyId={companyId}
          drivers={filteredDrivers}
          customers={customers}
          vehiclesById={vehiclesById}
          selectedDriverId={selectedDriverId}
          onSelectDriver={onSelectDriver}
          onInspectDriver={onInspectDriver}
          heightClass="h-[460px] lg:h-full"
          disableInlinePopup
        />
      </section>

      {/* Right Slide-in Driver Detail Panel (Docked on Desktop, Drawer on Mobile) */}
      {selectedDriver && (
        <aside
          aria-label={`Harita şoför detayı: ${selectedDriver.name}`}
          className="w-full lg:w-[316px] shrink-0 bg-white border border-slate-200 rounded-xl flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="p-4 border-b border-slate-200 flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="w-10 h-10 rounded-full text-white text-xs font-semibold flex items-center justify-center shrink-0"
                style={{ backgroundColor: selectedDriver.avatarColor }}
              >
                {selectedDriver.initials}
              </div>
              <div className="min-w-0">
                <h2 className="text-sm font-semibold text-slate-900 truncate">
                  {selectedDriver.name}
                </h2>
                <div className="text-[11px] font-mono text-slate-500 inline-flex items-center gap-1">
                  <Phone className="w-3 h-3" aria-hidden="true" />
                  <span>{selectedDriver.phone}</span>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onSelectDriver(null)}
              aria-label="Sağ detay panelini kapat"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Status & GPS Freshness Strip */}
          <div className="px-4 py-3 border-b border-slate-100 space-y-2.5 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <ShiftStatusBadge status={selectedDriver.shiftStatus} />
              <DriverMapStatusBadge status={selectedDriver.mapStatus} />
            </div>

            {(() => {
              const freshness = formatFreshness(selectedDriver.lastLocationMinutesAgo);
              const isStale = freshness.isStale || selectedDriver.mapStatus === 'Çevrimdışı';
              return (
                <div
                  className={`px-2.5 py-2 rounded-lg border flex items-center justify-between ${
                    isStale
                      ? 'bg-red-50/70 border-red-200 text-red-700'
                      : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    {isStale ? (
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    ) : (
                      <Clock className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                    )}
                    <span>{isStale ? 'Eski Konum' : 'Güncel Konum'}</span>
                  </span>
                  <span className="font-mono tabular-nums font-semibold">
                    {freshness.label}
                  </span>
                </div>
              );
            })()}

            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 inline-flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5" aria-hidden="true" />
                  Araç
                </span>
                <span className="font-mono text-[11px] font-medium text-slate-900">
                  {selectedVehicle
                    ? `${selectedVehicle.plate} · ${selectedVehicle.model}`
                    : 'Atanmadı'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 inline-flex items-center gap-1.5">
                  <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                  Sıradaki Hedef
                </span>
                <span className="font-medium text-slate-900 truncate max-w-[175px]">
                  {selectedDriver.currentDestination}
                </span>
              </div>
            </div>
          </div>

          {/* Tabs: Bugünkü Ziyaretler & Teslimatlar */}
          <div className="px-4 pt-2.5 border-b border-slate-200 flex gap-1">
            <button
              type="button"
              onClick={() => setDrawerTab('visits')}
              className={`px-3 py-1.5 text-xs font-medium border-b-2 transition-colors ${
                drawerTab === 'visits'
                  ? 'border-orange-600 text-orange-600'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              Bugünkü Ziyaretler ({selectedDriverTodayVisits.length})
            </button>
            <button
              type="button"
              onClick={() => setDrawerTab('deliveries')}
              className={`px-3 py-1.5 text-xs font-medium border-b-2 transition-colors ${
                drawerTab === 'deliveries'
                  ? 'border-orange-600 text-orange-600'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              Teslimatlar ({selectedDriver.deliveryLogs.length})
            </button>
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {drawerTab === 'visits' ? (
              selectedDriverTodayVisits.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500">
                  Bugün için atanmış ziyaret bulunmuyor.
                </div>
              ) : (
                selectedDriverTodayVisits.map((v) => (
                  <div key={v.id} className="px-4 py-3 flex items-start justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <div className="font-medium text-slate-900 truncate">
                        {customersById[v.customerId]?.name ?? '-'}
                      </div>
                      <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                        {v.plannedTime} · {v.packageCount} koli
                        {v.delayMinutes > 0 && (
                          <span className="ml-1.5 text-red-600 font-semibold">
                            +{v.delayMinutes} dk
                          </span>
                        )}
                      </div>
                    </div>
                    <VisitStatusBadge status={v.status} />
                  </div>
                ))
              )
            ) : selectedDriver.deliveryLogs.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">
                Bugün tamamlanmış teslimat kaydı yok.
              </div>
            ) : (
              selectedDriver.deliveryLogs.map((dl) => (
                <div key={dl.id} className="px-4 py-3 flex items-start justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <div className="font-medium text-slate-900 truncate">{dl.customerName}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {dl.time} · {dl.packages} koli · İmza: {dl.signedBy}
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Teslim
                  </span>
                </div>
              ))
            )}
          </div>

          <div className="p-3 border-t border-slate-200 bg-slate-50/70">
            <button
              type="button"
              onClick={() => onInspectDriver(selectedDriver.id)}
              className="w-full h-8 px-3 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors"
            >
              Tam Şoför Profilini Aç
            </button>
          </div>
        </aside>
      )}
    </div>
  );
}
