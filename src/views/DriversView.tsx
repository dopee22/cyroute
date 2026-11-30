import { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  MapPin,
  MoreHorizontal,
  Phone,
  Plus,
  Search,
  Truck,
  X,
} from 'lucide-react';
import type {
  Customer,
  Driver,
  ShiftStatus,
  Vehicle,
  VisitPlan,
} from '../types/cyroute';
import { ShiftStatusBadge, VisitStatusBadge } from '../components/StatusBadge';
import { TableSkeleton } from '../components/TableSkeleton';

interface DriversViewProps {
  drivers: Driver[];
  vehicles: Vehicle[];
  vehiclesById: Record<string, Vehicle>;
  visits: VisitPlan[];
  customersById: Record<string, Customer>;
  selectedDriverId: string | null;
  isLoading?: boolean;
  onSelectDriver: (id: string | null) => void;
  onShowOnMap?: (driverId: string) => void;
  onCreateDriver: (data: {
    name: string;
    phone: string;
    vehicleId: string | null;
  }) => void;
}

export function DriversView({
  drivers,
  vehicles,
  vehiclesById,
  visits,
  customersById,
  selectedDriverId,
  isLoading = false,
  onSelectDriver,
  onShowOnMap,
  onCreateDriver,
}: DriversViewProps) {
  const [search, setSearch] = useState('');
  const [shiftFilter, setShiftFilter] = useState<ShiftStatus | 'Tümü'>('Tümü');
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [detailTab, setDetailTab] = useState<
    'daily' | 'shifts' | 'locations' | 'deliveries' | 'performance'
  >('daily');

  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [vehicleId, setVehicleId] = useState('');
  const [formError, setFormError] = useState('');

  const filtered = drivers.filter((d) => {
    if (shiftFilter !== 'Tümü' && d.shiftStatus !== shiftFilter) return false;
    const q = search.trim().toLocaleLowerCase('tr-TR');
    if (q) {
      const plate = d.vehicleId ? vehiclesById[d.vehicleId]?.plate ?? '' : '';
      return `${d.name} ${d.phone} ${plate}`.toLocaleLowerCase('tr-TR').includes(q);
    }
    return true;
  });

  const selectedDriver = drivers.find((d) => d.id === selectedDriverId) ?? null;
  const driverVisits = selectedDriver
    ? visits.filter((v) => v.driverId === selectedDriver.id)
    : [];

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      setFormError('Şoför adı ve telefon zorunludur.');
      return;
    }
    onCreateDriver({
      name: name.trim(),
      phone: phone.trim(),
      vehicleId: vehicleId || null,
    });
    setName('');
    setPhone('');
    setVehicleId('');
    setFormError('');
    setCreateOpen(false);
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[240px]">
          <div className="relative flex-1 max-w-xs">
            <Search
              className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Şoför, telefon veya plaka ara..."
              aria-label="Şoför ara"
              className="w-full h-8 pl-8 pr-3 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white"
            />
          </div>

          <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg">
            {(['Tümü', 'Vardiyada', 'Molada', 'Vardiya Dışı'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setShiftFilter(status)}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap ${
                  shiftFilter === status
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setFormError('');
            setCreateOpen(true);
          }}
          className="h-9 px-4 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Yeni Şoför</span>
        </button>
      </div>

      {/* Drivers Table */}
      {isLoading ? (
        <TableSkeleton rows={5} columns={6} />
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-visible">
          {filtered.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <p className="text-sm font-medium text-slate-900">Şoför bulunamadı</p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setShiftFilter('Tümü');
                }}
                className="text-xs font-medium text-orange-600 hover:text-orange-700"
              >
                Filtreleri Temizle
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-medium text-slate-500">
                    <th className="py-2.5 px-4">Şoför</th>
                    <th className="py-2.5 px-4">Telefon</th>
                    <th className="py-2.5 px-4">Atanmış Araç</th>
                    <th className="py-2.5 px-4">Vardiya Durumu</th>
                    <th className="py-2.5 px-4 text-right">Bugünkü Ziyaret</th>
                    <th className="py-2.5 px-4 text-right">İşlem</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filtered.map((driver) => {
                    const vehicle = driver.vehicleId ? vehiclesById[driver.vehicleId] : undefined;
                    const menuOpen = openMenuId === driver.id;
                    return (
                      <tr key={driver.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3 px-4">
                          <button
                            type="button"
                            onClick={() => {
                              onSelectDriver(driver.id);
                              setDetailTab('daily');
                            }}
                            className="flex items-center gap-2.5 text-left group focus-visible:outline-none"
                          >
                            <div
                              className="w-8 h-8 rounded-full text-white text-[11px] font-semibold flex items-center justify-center shrink-0"
                              style={{ backgroundColor: driver.avatarColor }}
                            >
                              {driver.initials}
                            </div>
                            <div>
                              <div className="font-medium text-slate-900 group-hover:text-orange-600">
                                {driver.name}
                              </div>
                              <div className="text-[11px] text-slate-500">
                                {driver.lastLocationLabel}
                              </div>
                            </div>
                          </button>
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-700">{driver.phone}</td>
                        <td className="py-3 px-4">
                          {vehicle ? (
                            <div>
                              <div className="font-mono font-medium text-slate-900">
                                {vehicle.plate}
                              </div>
                              <div className="text-[11px] text-slate-500">{vehicle.model}</div>
                            </div>
                          ) : (
                            <span className="text-slate-400">Atanmadı</span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <ShiftStatusBadge status={driver.shiftStatus} />
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums font-medium text-slate-900">
                          {driver.todayCompletedCount} / {driver.todayPlannedCount}
                        </td>
                        <td className="py-3 px-4 text-right relative">
                          <button
                            type="button"
                            onClick={() => setOpenMenuId(menuOpen ? null : driver.id)}
                            aria-label={`${driver.name} hızlı işlemler`}
                            aria-expanded={menuOpen}
                            className="p-1.5 rounded-md text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors"
                          >
                            <MoreHorizontal className="w-4 h-4" />
                          </button>

                          {menuOpen && (
                            <div
                              role="menu"
                              className="absolute right-4 top-10 w-44 bg-white border border-slate-200 rounded-lg shadow-lg py-1 z-30 text-left"
                            >
                              <button
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                  onSelectDriver(driver.id);
                                  setDetailTab('daily');
                                  setOpenMenuId(null);
                                }}
                                className="w-full px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-50"
                              >
                                Detay Panelini Aç
                              </button>
                              <button
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                  onSelectDriver(driver.id);
                                  setDetailTab('performance');
                                  setOpenMenuId(null);
                                }}
                                className="w-full px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-50"
                              >
                                Performans Özeti
                              </button>
                              {onShowOnMap && (
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    onShowOnMap(driver.id);
                                    setOpenMenuId(null);
                                  }}
                                  className="w-full px-3 py-1.5 text-xs text-orange-600 hover:bg-orange-50"
                                >
                                  Canlı Haritada Göster
                                </button>
                              )}
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Driver Detail Slide-Over Drawer */}
      {selectedDriver && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/35"
          role="dialog"
          aria-modal="true"
          aria-label={`Şoför detayı: ${selectedDriver.name}`}
        >
          <div className="w-full max-w-xl bg-white h-full border-l border-slate-200 shadow-2xl flex flex-col overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-full text-white text-sm font-semibold flex items-center justify-center shrink-0"
                  style={{ backgroundColor: selectedDriver.avatarColor }}
                >
                  {selectedDriver.initials}
                </div>
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    {selectedDriver.name}
                  </h2>
                  <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                    <span className="inline-flex items-center gap-1 font-mono">
                      <Phone className="w-3 h-3" aria-hidden="true" />
                      {selectedDriver.phone}
                    </span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1 font-mono">
                      <Truck className="w-3 h-3" aria-hidden="true" />
                      {selectedDriver.vehicleId && vehiclesById[selectedDriver.vehicleId]
                        ? vehiclesById[selectedDriver.vehicleId].plate
                        : 'Araç yok'}
                    </span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onSelectDriver(null)}
                aria-label="Şoför detayını kapat"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 pt-3 border-b border-slate-200 flex gap-1 overflow-x-auto">
              {[
                { id: 'daily', label: 'Günlük Ziyaretler' },
                { id: 'shifts', label: 'Vardiya Geçmişi' },
                { id: 'locations', label: 'Konum Geçmişi' },
                { id: 'deliveries', label: 'Teslimat Kayıtları' },
                { id: 'performance', label: 'Performans' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setDetailTab(t.id as typeof detailTab)}
                  className={`px-3 py-2 text-xs font-medium border-b-2 whitespace-nowrap transition-colors ${
                    detailTab === t.id
                      ? 'border-orange-600 text-orange-600'
                      : 'border-transparent text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {detailTab === 'daily' && (
                <div className="border border-slate-200 rounded-xl divide-y divide-slate-100">
                  {driverVisits.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-500">
                      Atanmış ziyaret kaydı yok.
                    </div>
                  ) : (
                    driverVisits.map((v) => (
                      <div key={v.id} className="px-4 py-3 flex items-center justify-between text-xs">
                        <div>
                          <div className="font-medium text-slate-900">
                            {customersById[v.customerId]?.name ?? '-'}
                          </div>
                          <div className="text-[11px] font-mono text-slate-500">
                            {v.date} · {v.plannedTime} · {v.packageCount} koli
                          </div>
                        </div>
                        <VisitStatusBadge status={v.status} />
                      </div>
                    ))
                  )}
                </div>
              )}

              {detailTab === 'shifts' && (
                <div className="border border-slate-200 rounded-xl divide-y divide-slate-100">
                  {selectedDriver.shiftHistory.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-500">
                      Vardiya geçmişi bulunmuyor.
                    </div>
                  ) : (
                    selectedDriver.shiftHistory.map((sh, idx) => (
                      <div key={idx} className="px-4 py-3 flex items-center justify-between text-xs">
                        <div>
                          <div className="font-mono font-medium text-slate-900">{sh.date}</div>
                          <div className="text-[11px] text-slate-500">
                            {sh.start} – {sh.end}
                          </div>
                        </div>
                        <div className="text-right font-mono tabular-nums text-slate-700">
                          <div>{sh.totalKm} km</div>
                          <div className="text-[11px] text-slate-500">
                            {sh.completedVisits} ziyaret
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {detailTab === 'locations' && (
                <div className="border border-slate-200 rounded-xl divide-y divide-slate-100">
                  {selectedDriver.locationHistory.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-500">
                      Konum geçmişi kaydı yok.
                    </div>
                  ) : (
                    selectedDriver.locationHistory.map((loc, idx) => (
                      <div key={idx} className="px-4 py-3 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                          <span className="font-medium text-slate-900">{loc.area}</span>
                        </div>
                        <div className="flex items-center gap-3 font-mono tabular-nums text-slate-500">
                          <span>{loc.speedKmh} km/s</span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" aria-hidden="true" />
                            {loc.time}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {detailTab === 'deliveries' && (
                <div className="border border-slate-200 rounded-xl divide-y divide-slate-100">
                  {selectedDriver.deliveryLogs.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-500">
                      Teslimat kaydı bulunmuyor.
                    </div>
                  ) : (
                    selectedDriver.deliveryLogs.map((dl) => (
                      <div key={dl.id} className="px-4 py-3 flex items-center justify-between text-xs">
                        <div>
                          <div className="font-medium text-slate-900">{dl.customerName}</div>
                          <div className="text-[11px] text-slate-500">
                            {dl.time} · {dl.packages} koli · İmza: {dl.signedBy}
                          </div>
                        </div>
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          {dl.status}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              )}

              {detailTab === 'performance' && (
                <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 text-xs">
                  <div className="p-4 flex items-center justify-between">
                    <span className="text-slate-600">Zamanında Teslimat Oranı</span>
                    <span className="font-mono tabular-nums font-semibold text-emerald-700 text-sm">
                      %{selectedDriver.onTimeRatePct}
                    </span>
                  </div>
                  <div className="p-4 flex items-center justify-between">
                    <span className="text-slate-600">Ortalama Ziyaret Süresi</span>
                    <span className="font-mono tabular-nums font-semibold text-slate-900 text-sm">
                      {selectedDriver.avgVisitMinutes} dk
                    </span>
                  </div>
                  <div className="p-4 flex items-center justify-between">
                    <span className="text-slate-600">Bugünkü İlerleme</span>
                    <span className="font-mono tabular-nums font-semibold text-slate-900 text-sm">
                      {selectedDriver.todayCompletedCount} / {selectedDriver.todayPlannedCount} ziyaret
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* New Driver Modal */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-driver-title"
        >
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200">
              <h2 id="new-driver-title" className="text-sm font-semibold text-slate-900">
                Yeni Şoför Ekle
              </h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                aria-label="Kapat"
                className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-5 space-y-3 text-xs">
              <div>
                <label htmlFor="drv-name" className="block font-medium text-slate-700 mb-1">
                  Ad Soyad
                </label>
                <input
                  id="drv-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Örn: Kerem Yıldırım"
                  className="w-full h-9 px-2.5 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label htmlFor="drv-phone" className="block font-medium text-slate-700 mb-1">
                  Telefon
                </label>
                <input
                  id="drv-phone"
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0532 000 00 00"
                  className="w-full h-9 px-2.5 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label htmlFor="drv-vehicle" className="block font-medium text-slate-700 mb-1">
                  Atanacak Araç (İsteğe Bağlı)
                </label>
                <select
                  id="drv-vehicle"
                  value={vehicleId}
                  onChange={(e) => setVehicleId(e.target.value)}
                  className="w-full h-9 px-2 border border-slate-200 rounded-lg bg-white"
                >
                  <option value="">Atanmadı</option>
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.plate} · {v.model}
                    </option>
                  ))}
                </select>
              </div>
              {formError && <p className="text-[11px] text-red-600">{formError}</p>}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-3.5 py-2 rounded-lg border border-slate-200 text-slate-700 font-medium"
                >
                  Vazgeç
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-orange-600 hover:bg-orange-700 text-white font-medium"
                >
                  Şoförü Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
