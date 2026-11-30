import { useState } from 'react';
import {
  Fuel,
  Gauge,
  MoreHorizontal,
  Plus,
  Search,
  Truck,
  User,
  Wrench,
  X,
} from 'lucide-react';
import type { Driver, Vehicle, VehicleStatus } from '../types/cyroute';
import { VehicleStatusBadge } from '../components/StatusBadge';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { TableSkeleton } from '../components/TableSkeleton';

interface VehiclesViewProps {
  vehicles: Vehicle[];
  driversById: Record<string, Driver>;
  isLoading?: boolean;
  onCreateVehicle: (data: {
    plate: string;
    model: string;
    type: Vehicle['type'];
  }) => void;
  onChangeVehicleStatus: (vehicleId: string, status: VehicleStatus) => void;
}

export function VehiclesView({
  vehicles,
  driversById,
  isLoading = false,
  onCreateVehicle,
  onChangeVehicleStatus,
}: VehiclesViewProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<VehicleStatus | 'Tümü'>('Tümü');
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [plate, setPlate] = useState('');
  const [model, setModel] = useState('');
  const [type, setType] = useState<Vehicle['type']>('Panelvan');
  const [formError, setFormError] = useState('');

  const [maintenanceTarget, setMaintenanceTarget] = useState<Vehicle | null>(null);

  const filtered = vehicles.filter((v) => {
    if (statusFilter !== 'Tümü' && v.status !== statusFilter) return false;
    const q = search.trim().toLocaleLowerCase('tr-TR');
    if (q) {
      const driverName = v.assignedDriverId ? driversById[v.assignedDriverId]?.name ?? '' : '';
      return `${v.plate} ${v.model} ${driverName}`.toLocaleLowerCase('tr-TR').includes(q);
    }
    return true;
  });

  const selectedVehicle = vehicles.find((v) => v.id === selectedVehicleId) ?? null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!plate.trim() || !model.trim()) {
      setFormError('Plaka ve araç modeli zorunludur.');
      return;
    }
    onCreateVehicle({
      plate: plate.trim().toUpperCase(),
      model: model.trim(),
      type,
    });
    setPlate('');
    setModel('');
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
              placeholder="Plaka, model veya şoför ara..."
              aria-label="Araç ara"
              className="w-full h-8 pl-8 pr-3 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white"
            />
          </div>

          <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg">
            {(['Tümü', 'Aktif', 'Bakımda', 'Parkta'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap ${
                  statusFilter === status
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
          <span>Yeni Araç</span>
        </button>
      </div>

      {isLoading ? (
        <TableSkeleton rows={5} columns={6} />
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-visible">
          {filtered.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <p className="text-sm font-medium text-slate-900">Araç kaydı bulunamadı</p>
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
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-medium text-slate-500">
                    <th className="py-2.5 px-4">Plaka</th>
                    <th className="py-2.5 px-4">Araç Modeli</th>
                    <th className="py-2.5 px-4">Atanmış Şoför</th>
                    <th className="py-2.5 px-4">Durum</th>
                    <th className="py-2.5 px-4">Son Kullanım</th>
                    <th className="py-2.5 px-4 text-right">İşlem</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filtered.map((vehicle) => {
                    const driver = vehicle.assignedDriverId
                      ? driversById[vehicle.assignedDriverId]
                      : undefined;
                    const menuOpen = openMenuId === vehicle.id;
                    return (
                      <tr
                        key={vehicle.id}
                        onClick={() => setSelectedVehicleId(vehicle.id)}
                        className="cursor-pointer hover:bg-slate-50/70 transition-colors"
                      >
                        <td className="py-3 px-4">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedVehicleId(vehicle.id);
                            }}
                            className="font-mono font-semibold text-slate-900 hover:text-orange-600 focus-visible:outline-none focus-visible:underline"
                          >
                            {vehicle.plate}
                          </button>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-medium text-slate-900">{vehicle.model}</div>
                          <div className="text-[11px] text-slate-500">{vehicle.type}</div>
                        </td>
                        <td className="py-3 px-4 text-slate-700">
                          {driver ? driver.name : <span className="text-slate-400">Atanmadı</span>}
                        </td>
                        <td className="py-3 px-4">
                          <VehicleStatusBadge status={vehicle.status} />
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-slate-700">{vehicle.lastUsedAt}</div>
                          <div className="text-[11px] font-mono tabular-nums text-slate-400">
                            {vehicle.odometerKm.toLocaleString('tr-TR')} km
                          </div>
                        </td>
                        <td
                          className="py-3 px-4 text-right relative"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => setOpenMenuId(menuOpen ? null : vehicle.id)}
                            aria-label={`${vehicle.plate} hızlı işlemler`}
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
                                  setSelectedVehicleId(vehicle.id);
                                  setOpenMenuId(null);
                                }}
                                className="w-full px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-50"
                              >
                                Araç Detayını Aç
                              </button>
                              {vehicle.status === 'Bakımda' ? (
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    onChangeVehicleStatus(vehicle.id, 'Aktif');
                                    setOpenMenuId(null);
                                  }}
                                  className="w-full px-3 py-1.5 text-xs text-emerald-700 hover:bg-emerald-50"
                                >
                                  Aktif Duruma Al
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setMaintenanceTarget(vehicle);
                                    setOpenMenuId(null);
                                  }}
                                  className="w-full px-3 py-1.5 text-xs text-red-600 hover:bg-red-50 flex items-center gap-1.5"
                                >
                                  <Wrench className="w-3 h-3" aria-hidden="true" />
                                  <span>Bakıma Al</span>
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

      {/* Right Slide-Over Vehicle Detail Drawer */}
      {selectedVehicle && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/35"
          role="dialog"
          aria-modal="true"
          aria-label={`Araç detayı: ${selectedVehicle.plate}`}
        >
          <div className="w-full max-w-md bg-white h-full border-l border-slate-200 shadow-2xl flex flex-col overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-start justify-between gap-3">
              <div>
                <div className="font-mono text-base font-semibold text-slate-900">
                  {selectedVehicle.plate}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {selectedVehicle.model} · {selectedVehicle.type}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedVehicleId(null)}
                aria-label="Araç detayını kapat"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
              <div className="flex items-center justify-between">
                <VehicleStatusBadge status={selectedVehicle.status} />
                <span className="text-slate-500">{selectedVehicle.lastUsedAt}</span>
              </div>

              <div className="border-t border-b border-slate-100 py-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-slate-500">
                    <User className="w-3.5 h-3.5" aria-hidden="true" />
                    Atanmış Şoför
                  </span>
                  <span className="font-medium text-slate-900">
                    {selectedVehicle.assignedDriverId
                      ? driversById[selectedVehicle.assignedDriverId]?.name ?? '-'
                      : 'Atanmadı'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-slate-500">
                    <Gauge className="w-3.5 h-3.5" aria-hidden="true" />
                    Kilometre
                  </span>
                  <span className="font-mono tabular-nums font-medium text-slate-900">
                    {selectedVehicle.odometerKm.toLocaleString('tr-TR')} km
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-slate-500">
                    <Fuel className="w-3.5 h-3.5" aria-hidden="true" />
                    Yakıt Seviyesi
                  </span>
                  <span className="font-mono tabular-nums font-medium text-slate-900">
                    %{selectedVehicle.fuelLevelPct}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-slate-500">
                    <Truck className="w-3.5 h-3.5" aria-hidden="true" />
                    Araç Segmenti
                  </span>
                  <span className="font-medium text-slate-900">{selectedVehicle.type}</span>
                </div>
              </div>

              <div>
                <div className="font-medium text-slate-700 mb-2">Durum İşlemleri</div>
                <div className="grid grid-cols-3 gap-2">
                  {(['Aktif', 'Parkta', 'Bakımda'] as VehicleStatus[]).map((st) => {
                    const active = selectedVehicle.status === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => {
                          if (st === 'Bakımda' && !active) {
                            setMaintenanceTarget(selectedVehicle);
                          } else {
                            onChangeVehicleStatus(selectedVehicle.id, st);
                          }
                        }}
                        className={`py-2 px-2 rounded-lg border text-xs font-medium transition-colors ${
                          active
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {st}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedVehicleId(null)}
                className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800"
              >
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Vehicle Modal */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-vehicle-title"
        >
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200">
              <h2 id="new-vehicle-title" className="text-sm font-semibold text-slate-900">
                Yeni Araç Ekle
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
            <form onSubmit={handleSubmit} className="p-5 space-y-3 text-xs">
              <div>
                <label htmlFor="veh-plate" className="block font-medium text-slate-700 mb-1">
                  Plaka
                </label>
                <input
                  id="veh-plate"
                  type="text"
                  value={plate}
                  onChange={(e) => setPlate(e.target.value)}
                  placeholder="34 MR 780"
                  className="w-full h-9 px-2.5 border border-slate-200 rounded-lg font-mono uppercase"
                />
              </div>
              <div>
                <label htmlFor="veh-model" className="block font-medium text-slate-700 mb-1">
                  Araç Modeli
                </label>
                <input
                  id="veh-model"
                  type="text"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder="Ford Transit 350M"
                  className="w-full h-9 px-2.5 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label htmlFor="veh-type" className="block font-medium text-slate-700 mb-1">
                  Araç Tipi
                </label>
                <select
                  id="veh-type"
                  value={type}
                  onChange={(e) => setType(e.target.value as Vehicle['type'])}
                  className="w-full h-9 px-2 border border-slate-200 rounded-lg bg-white"
                >
                  <option value="Panelvan">Panelvan</option>
                  <option value="Soğutuculu">Soğutuculu</option>
                  <option value="Kamyonet">Kamyonet</option>
                  <option value="Hafif Ticari">Hafif Ticari</option>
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
                  Aracı Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(maintenanceTarget)}
        title="Aracı Bakıma Al"
        description={
          maintenanceTarget
            ? `${maintenanceTarget.plate} (${maintenanceTarget.model}) aracını bakımda olarak işaretlemek istiyor musunuz?`
            : ''
        }
        confirmLabel="Bakıma Al"
        tone="warning"
        onCancel={() => setMaintenanceTarget(null)}
        onConfirm={() => {
          if (maintenanceTarget) {
            onChangeVehicleStatus(maintenanceTarget.id, 'Bakımda');
            setMaintenanceTarget(null);
          }
        }}
      />
    </div>
  );
}
