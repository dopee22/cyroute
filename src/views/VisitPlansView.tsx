import { useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  ChevronDown,
  ChevronUp,
  GripVertical,
  List,
  MapPin,
  MoreHorizontal,
  Package,
  Plus,
  Search,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import type {
  Customer,
  Driver,
  Vehicle,
  VisitPlan,
  VisitStatus,
} from '../types/cyroute';
import {
  filterVisits,
  validateVisitForm,
  type VisitFormInput,
} from '../utils/cyrouteLogic';
import { VisitStatusBadge } from '../components/StatusBadge';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { TableSkeleton } from '../components/TableSkeleton';

interface VisitPlansViewProps {
  todayDate: string;
  visits: VisitPlan[];
  customers: Customer[];
  drivers: Driver[];
  customersById: Record<string, Customer>;
  driversById: Record<string, Driver>;
  vehiclesById: Record<string, Vehicle>;
  isLoading?: boolean;
  onCreateVisit: (input: VisitFormInput & { priority: 'Normal' | 'Öncelikli'; notes: string }) => void;
  onUpdateVisitStatus: (visitId: string, status: VisitStatus) => void;
  onMoveVisitDay: (visitId: string, dayIndex: number, date: string, dayLabel: string) => void;
  onDeleteVisit: (visitId: string) => void;
  openCreateModalSignal: number;
}

const ALL_STATUSES: VisitStatus[] = [
  'Planlandı',
  'Yolda',
  'Başladı',
  'Tamamlandı',
  'Gecikti',
  'Mazeretli',
  'Ertelendi',
  'İptal edildi',
];

const WEEK_DAYS = [
  { index: 0, label: 'Pazartesi', date: '2026-11-23' },
  { index: 1, label: 'Salı', date: '2026-11-24' },
  { index: 2, label: 'Çarşamba', date: '2026-11-25' },
  { index: 3, label: 'Perşembe', date: '2026-11-26' },
  { index: 4, label: 'Cuma', date: '2026-11-27' },
];

export function VisitPlansView({
  todayDate,
  visits,
  customers,
  drivers,
  customersById,
  driversById,
  vehiclesById,
  isLoading = false,
  onCreateVisit,
  onUpdateVisitStatus,
  onMoveVisitDay,
  onDeleteVisit,
  openCreateModalSignal,
}: VisitPlansViewProps) {
  const [viewMode, setViewMode] = useState<'list' | 'daily' | 'weekly'>('list');
  const [search, setSearch] = useState('');
  const [customerFilter, setCustomerFilter] = useState('Tümü');
  const [driverFilter, setDriverFilter] = useState('Tümü');
  const [statusFilter, setStatusFilter] = useState<VisitStatus | 'Tümü'>('Tümü');
  const [onlyDelayed, setOnlyDelayed] = useState(false);

  const [selectedVisitId, setSelectedVisitId] = useState<string | null>(null);
  const [openMenuVisitId, setOpenMenuVisitId] = useState<string | null>(null);
  const [draggedVisitId, setDraggedVisitId] = useState<string | null>(null);
  const [dropDayIndex, setDropDayIndex] = useState<number | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [lastSignal, setLastSignal] = useState(openCreateModalSignal);
  if (openCreateModalSignal !== lastSignal) {
    setLastSignal(openCreateModalSignal);
    setCreateOpen(true);
  }

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [formState, setFormState] = useState<VisitFormInput>({
    customerId: customers[0]?.id ?? '',
    driverId: drivers[0]?.id ?? '',
    date: todayDate,
    plannedTime: '14:00',
    packageCount: 10,
  });
  const [priority, setPriority] = useState<'Normal' | 'Öncelikli'>('Normal');
  const [notes, setNotes] = useState('');
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof VisitFormInput, string>>>({});

  const [deleteTarget, setDeleteTarget] = useState<VisitPlan | null>(null);

  const filteredVisits = filterVisits(
    visits,
    {
      search,
      customerId: customerFilter,
      driverId: driverFilter,
      status: statusFilter,
      onlyDelayed,
    },
    customersById,
    driversById
  );

  const selectedVisit = visits.find((v) => v.id === selectedVisitId) ?? null;

  const resetFilters = () => {
    setSearch('');
    setCustomerFilter('Tümü');
    setDriverFilter('Tümü');
    setStatusFilter('Tümü');
    setOnlyDelayed(false);
  };

  const handleOpenCreate = () => {
    setFormState({
      customerId: customers[0]?.id ?? '',
      driverId: drivers[0]?.id ?? '',
      date: todayDate,
      plannedTime: '14:00',
      packageCount: 10,
    });
    setPriority('Normal');
    setNotes('');
    setFormErrors({});
    setShowAdvanced(false);
    setCreateOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateVisitForm(formState);
    if (!validation.valid) {
      setFormErrors(validation.errors);
      return;
    }
    onCreateVisit({ ...formState, priority, notes });
    setCreateOpen(false);
  };

  const dailyVisits = filteredVisits
    .filter((v) => v.date === todayDate)
    .sort((a, b) => a.plannedTime.localeCompare(b.plannedTime));

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-3.5 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                viewMode === 'list'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <List className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Liste</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('daily')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                viewMode === 'daily'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Günlük Takvim</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('weekly')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                viewMode === 'weekly'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Haftalık Takvim</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleOpenCreate}
            className="h-9 px-4 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Yeni Ziyaret Planla</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          <div className="relative">
            <Search
              className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Müşteri, ilçe veya şoför ara..."
              aria-label="Ziyaret ara"
              className="w-full h-8 pl-8 pr-3 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white"
            />
          </div>

          <select
            aria-label="Müşteriye göre filtrele"
            value={customerFilter}
            onChange={(e) => setCustomerFilter(e.target.value)}
            className="h-8 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="Tümü">Tüm Müşteriler</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Şoföre göre filtrele"
            value={driverFilter}
            onChange={(e) => setDriverFilter(e.target.value)}
            className="h-8 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="Tümü">Tüm Şoförler</option>
            {drivers.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Duruma göre filtrele"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as VisitStatus | 'Tümü')}
            className="h-8 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="Tümü">Tüm Durumlar</option>
            {ALL_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setOnlyDelayed((v) => !v)}
            aria-pressed={onlyDelayed}
            className={`h-8 px-3 rounded-lg border text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
              onlyDelayed
                ? 'bg-red-50 text-red-700 border-red-200'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Sadece Gecikenler</span>
          </button>
        </div>
      </div>

      {/* Loading / Empty / Data States */}
      {isLoading ? (
        <TableSkeleton rows={6} columns={5} />
      ) : filteredVisits.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
          <p className="text-sm font-medium text-slate-900">
            Seçili filtrelere uygun ziyaret planı bulunamadı
          </p>
          <p className="text-xs text-slate-500">
            Filtreleri temizleyebilir veya yeni bir ziyaret planı oluşturabilirsiniz.
          </p>
          <div className="flex items-center justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={resetFilters}
              className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
            >
              Filtreleri Temizle
            </button>
            <button
              type="button"
              onClick={handleOpenCreate}
              className="px-3.5 py-2 text-xs font-medium text-white bg-orange-600 rounded-lg hover:bg-orange-700"
            >
              Yeni Ziyaret Planla
            </button>
          </div>
        </div>
      ) : viewMode === 'list' ? (
        /* List Table View */
        <div className="bg-white border border-slate-200 rounded-xl overflow-visible">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-medium text-slate-500">
                  <th className="py-2.5 px-4">Müşteri</th>
                  <th className="py-2.5 px-4">Şoför</th>
                  <th className="py-2.5 px-4">Tarih & Saat</th>
                  <th className="py-2.5 px-4">Durum</th>
                  <th className="py-2.5 px-4 text-right">İşlem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredVisits.map((visit) => {
                  const customer = customersById[visit.customerId];
                  const driver = driversById[visit.driverId];
                  const menuOpen = openMenuVisitId === visit.id;
                  return (
                    <tr
                      key={visit.id}
                      onClick={() => setSelectedVisitId(visit.id)}
                      className={`cursor-pointer transition-colors ${
                        selectedVisitId === visit.id ? 'bg-orange-50/40' : 'hover:bg-slate-50/70'
                      }`}
                    >
                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedVisitId(visit.id);
                          }}
                          className="text-left font-medium text-slate-900 hover:text-orange-600 focus-visible:outline-none focus-visible:underline"
                        >
                          {customer?.name ?? 'Müşteri'}
                        </button>
                        <div className="text-[11px] text-slate-500">
                          {customer?.district} · {visit.packageCount} koli
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-700">{driver?.name ?? '-'}</td>
                      <td className="py-3 px-4 font-mono tabular-nums">
                        <div className="text-slate-900 flex items-center gap-2">
                          <span>{visit.plannedTime}</span>
                          {visit.delayMinutes > 0 && (
                            <span className="text-[11px] font-medium text-red-600 bg-red-50 px-1.5 py-0.5 rounded">
                              +{visit.delayMinutes} dk
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-400">{visit.date}</div>
                      </td>
                      <td className="py-3 px-4">
                        <VisitStatusBadge status={visit.status} />
                      </td>
                      <td
                        className="py-3 px-4 text-right relative"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <select
                            aria-label={`${customer?.name ?? visit.id} durumunu değiştir`}
                            value={visit.status}
                            onChange={(e) =>
                              onUpdateVisitStatus(visit.id, e.target.value as VisitStatus)
                            }
                            className="h-7 px-2 text-[11px] bg-white border border-slate-200 rounded-md text-slate-600 hover:border-slate-300 focus:outline-none focus:ring-1 focus:ring-orange-500"
                          >
                            {ALL_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() =>
                              setOpenMenuVisitId(menuOpen ? null : visit.id)
                            }
                            aria-label={`${visit.id} hızlı işlemler`}
                            aria-expanded={menuOpen}
                            className="p-1.5 rounded-md text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors"
                          >
                            <MoreHorizontal className="w-4 h-4" />
                          </button>
                        </div>

                        {menuOpen && (
                          <div
                            role="menu"
                            className="absolute right-4 top-10 w-44 bg-white border border-slate-200 rounded-lg shadow-lg py-1 z-30 text-left"
                          >
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                setSelectedVisitId(visit.id);
                                setOpenMenuVisitId(null);
                              }}
                              className="w-full px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-50"
                            >
                              Detayı Görüntüle
                            </button>
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                onUpdateVisitStatus(visit.id, 'Tamamlandı');
                                setOpenMenuVisitId(null);
                              }}
                              className="w-full px-3 py-1.5 text-xs text-emerald-700 hover:bg-emerald-50"
                            >
                              Tamamlandı İşaretle
                            </button>
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                setDeleteTarget(visit);
                                setOpenMenuVisitId(null);
                              }}
                              className="w-full px-3 py-1.5 text-xs text-red-600 hover:bg-red-50 flex items-center gap-1.5"
                            >
                              <Trash2 className="w-3 h-3" aria-hidden="true" />
                              <span>Planı Sil</span>
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : viewMode === 'daily' ? (
        /* Daily Schedule View */
        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
          <div className="px-4 py-3 bg-slate-50/60 flex items-center justify-between text-xs font-semibold text-slate-900">
            <span>Bugünkü Ziyaret Akışı · {todayDate}</span>
            <span className="text-slate-500 font-normal">{dailyVisits.length} planlı ziyaret</span>
          </div>
          {dailyVisits.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              Bugün için planlanmış ziyaret bulunmuyor.
            </div>
          ) : (
            dailyVisits.map((visit) => {
              const customer = customersById[visit.customerId];
              const driver = driversById[visit.driverId];
              return (
                <button
                  key={visit.id}
                  type="button"
                  onClick={() => setSelectedVisitId(visit.id)}
                  className="w-full text-left px-4 py-3 flex flex-wrap items-center justify-between gap-3 hover:bg-slate-50/60 transition-colors"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-16 shrink-0 font-mono tabular-nums text-sm font-semibold text-slate-900">
                      {visit.plannedTime}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-900 truncate">
                        {customer?.name ?? '-'}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">
                        {driver?.name ?? '-'} · {customer?.district} · {visit.packageCount} koli
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {visit.delayMinutes > 0 && (
                      <span className="text-[11px] font-mono font-medium text-red-600">
                        +{visit.delayMinutes} dk
                      </span>
                    )}
                    <VisitStatusBadge status={visit.status} />
                  </div>
                </button>
              );
            })
          )}
        </div>
      ) : (
        /* Weekly Calendar Grid with Drag-and-Drop Rescheduling */
        <div className="space-y-2">
          <div className="text-[11px] text-slate-500 flex items-center justify-between px-1">
            <span>Ziyaret kartlarını günler arasında sürükleyip bırakarak yeniden planlayabilirsiniz.</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            {WEEK_DAYS.map((day) => {
              const dayVisits = filteredVisits
                .filter((v) => v.dayIndex === day.index || v.date === day.date)
                .sort((a, b) => a.plannedTime.localeCompare(b.plannedTime));
              const isToday = day.date === todayDate;
              const isDropActive = dropDayIndex === day.index;

              return (
                <div
                  key={day.date}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDropDayIndex(day.index);
                  }}
                  onDragLeave={() => setDropDayIndex(null)}
                  onDrop={(e) => {
                    e.preventDefault();
                    const vId = e.dataTransfer.getData('text/plain') || draggedVisitId;
                    if (vId) {
                      onMoveVisitDay(vId, day.index, day.date, day.label);
                    }
                    setDraggedVisitId(null);
                    setDropDayIndex(null);
                  }}
                  className={`bg-white border rounded-xl overflow-hidden flex flex-col transition-colors ${
                    isDropActive
                      ? 'border-orange-500 ring-2 ring-orange-200'
                      : isToday
                      ? 'border-orange-300'
                      : 'border-slate-200'
                  }`}
                >
                  <div
                    className={`px-3 py-2.5 border-b text-xs font-semibold flex items-center justify-between ${
                      isToday
                        ? 'bg-orange-50/70 border-orange-200 text-orange-900'
                        : 'bg-slate-50/70 border-slate-200 text-slate-900'
                    }`}
                  >
                    <span>{day.label}</span>
                    <span className="text-[11px] font-mono font-normal text-slate-500">
                      {day.date.slice(5)}
                    </span>
                  </div>
                  <div className="p-2 space-y-2 flex-1 min-h-[240px]">
                    {dayVisits.length === 0 ? (
                      <div className="h-full flex items-center justify-center text-[11px] text-slate-400 py-8">
                        Buraya bırakın
                      </div>
                    ) : (
                      dayVisits.map((v) => {
                        const customer = customersById[v.customerId];
                        const driver = driversById[v.driverId];
                        return (
                          <div
                            key={v.id}
                            draggable
                            onDragStart={(e) => {
                              setDraggedVisitId(v.id);
                              e.dataTransfer.setData('text/plain', v.id);
                            }}
                            onDragEnd={() => {
                              setDraggedVisitId(null);
                              setDropDayIndex(null);
                            }}
                            className="p-2.5 rounded-lg border border-slate-200 bg-slate-50/60 hover:bg-white hover:border-slate-300 space-y-1.5 cursor-grab active:cursor-grabbing transition-colors"
                          >
                            <div className="flex items-center justify-between gap-1 text-[11px] font-mono tabular-nums text-slate-700">
                              <span className="inline-flex items-center gap-1 font-semibold">
                                <GripVertical className="w-3 h-3 text-slate-400" aria-hidden="true" />
                                {v.plannedTime}
                              </span>
                              {v.delayMinutes > 0 && (
                                <span className="text-red-600 font-medium">+{v.delayMinutes} dk</span>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => setSelectedVisitId(v.id)}
                              className="block w-full text-left text-xs font-medium text-slate-900 hover:text-orange-600 truncate"
                            >
                              {customer?.name ?? '-'}
                            </button>
                            <div className="text-[11px] text-slate-500 truncate">
                              {driver?.name ?? '-'}
                            </div>
                            <div className="pt-0.5">
                              <VisitStatusBadge status={v.status} />
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Right Slide-Over Visit Detail Panel */}
      {selectedVisit && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/35"
          role="dialog"
          aria-modal="true"
          aria-label={`Ziyaret detayı: ${selectedVisit.id}`}
        >
          <div className="w-full max-w-md bg-white h-full border-l border-slate-200 shadow-2xl flex flex-col overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-start justify-between gap-3">
              <div>
                <div className="text-[11px] font-mono text-slate-500">{selectedVisit.id}</div>
                <h2 className="text-base font-semibold text-slate-900 mt-0.5">
                  {customersById[selectedVisit.customerId]?.name ?? 'Müşteri'}
                </h2>
                <div className="text-xs text-slate-500 mt-0.5">
                  {selectedVisit.date} · {selectedVisit.plannedTime}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedVisitId(null)}
                aria-label="Ziyaret detay panelini kapat"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
              <div className="flex items-center justify-between">
                <VisitStatusBadge status={selectedVisit.status} />
                {selectedVisit.delayMinutes > 0 && (
                  <span className="font-mono font-semibold text-red-600 bg-red-50 px-2 py-0.5 rounded">
                    +{selectedVisit.delayMinutes} dk gecikme
                  </span>
                )}
              </div>

              <div className="border-t border-b border-slate-100 py-3.5 space-y-2.5">
                <div className="flex items-start gap-2.5 text-slate-700">
                  <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    {customersById[selectedVisit.customerId]?.address ??
                      customersById[selectedVisit.customerId]?.district ??
                      '-'}
                  </span>
                </div>
                <div className="flex items-center gap-2.5 text-slate-700">
                  <Truck className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                  <span>
                    {driversById[selectedVisit.driverId]?.name ?? '-'}
                    {driversById[selectedVisit.driverId]?.vehicleId &&
                    vehiclesById[driversById[selectedVisit.driverId].vehicleId!]
                      ? ` · ${
                          vehiclesById[driversById[selectedVisit.driverId].vehicleId!].plate
                        }`
                      : ''}
                  </span>
                </div>
                <div className="flex items-center gap-2.5 text-slate-700">
                  <Package className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                  <span>
                    {selectedVisit.packageCount} koli · Öncelik: {selectedVisit.priority}
                  </span>
                </div>
              </div>

              {selectedVisit.notes && (
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-slate-700">
                  <div className="font-medium text-slate-900 mb-1">Operasyon Notu</div>
                  <div>{selectedVisit.notes}</div>
                </div>
              )}

              <div>
                <label
                  htmlFor="detail-visit-status"
                  className="block font-medium text-slate-700 mb-1.5"
                >
                  Ziyaret Durumunu Güncelle
                </label>
                <select
                  id="detail-visit-status"
                  value={selectedVisit.status}
                  onChange={(e) =>
                    onUpdateVisitStatus(selectedVisit.id, e.target.value as VisitStatus)
                  }
                  className="w-full h-9 px-2.5 border border-slate-200 rounded-lg bg-white"
                >
                  {ALL_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="font-medium text-slate-700 mb-1.5">Günü Değiştir</div>
                <div className="grid grid-cols-5 gap-1.5">
                  {WEEK_DAYS.map((day) => {
                    const active = selectedVisit.date === day.date;
                    return (
                      <button
                        key={day.date}
                        type="button"
                        onClick={() =>
                          onMoveVisitDay(selectedVisit.id, day.index, day.date, day.label)
                        }
                        className={`py-1.5 px-1 rounded-md border text-[11px] font-medium transition-colors ${
                          active
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {day.label.slice(0, 3)}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setDeleteTarget(selectedVisit);
                  setSelectedVisitId(null);
                }}
                className="px-3 py-2 rounded-lg text-xs font-medium text-red-600 hover:bg-red-50 inline-flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Planı Sil</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedVisitId(null)}
                className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800"
              >
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Visit Modal */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-visit-title"
        >
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200">
              <h2 id="new-visit-title" className="text-sm font-semibold text-slate-900">
                Yeni Ziyaret Planla
              </h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                aria-label="Formu kapat"
                className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-3.5 text-xs">
              <div>
                <label htmlFor="visit-customer" className="block font-medium text-slate-700 mb-1">
                  Müşteri
                </label>
                <select
                  id="visit-customer"
                  value={formState.customerId}
                  onChange={(e) => setFormState({ ...formState, customerId: e.target.value })}
                  className="w-full h-9 px-2.5 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  <option value="">Müşteri seçiniz</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.district})
                    </option>
                  ))}
                </select>
                {formErrors.customerId && (
                  <p className="mt-1 text-[11px] text-red-600">{formErrors.customerId}</p>
                )}
              </div>

              <div>
                <label htmlFor="visit-driver" className="block font-medium text-slate-700 mb-1">
                  Şoför
                </label>
                <select
                  id="visit-driver"
                  value={formState.driverId}
                  onChange={(e) => setFormState({ ...formState, driverId: e.target.value })}
                  className="w-full h-9 px-2.5 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  <option value="">Şoför seçiniz</option>
                  {drivers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.shiftStatus})
                    </option>
                  ))}
                </select>
                {formErrors.driverId && (
                  <p className="mt-1 text-[11px] text-red-600">{formErrors.driverId}</p>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label htmlFor="visit-date" className="block font-medium text-slate-700 mb-1">
                    Tarih
                  </label>
                  <input
                    id="visit-date"
                    type="date"
                    value={formState.date}
                    onChange={(e) => setFormState({ ...formState, date: e.target.value })}
                    className="w-full h-9 px-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                  {formErrors.date && (
                    <p className="mt-1 text-[11px] text-red-600">{formErrors.date}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="visit-time" className="block font-medium text-slate-700 mb-1">
                    Planlanan Saat
                  </label>
                  <input
                    id="visit-time"
                    type="time"
                    value={formState.plannedTime}
                    onChange={(e) => setFormState({ ...formState, plannedTime: e.target.value })}
                    className="w-full h-9 px-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                  {formErrors.plannedTime && (
                    <p className="mt-1 text-[11px] text-red-600">{formErrors.plannedTime}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="visit-packages" className="block font-medium text-slate-700 mb-1">
                    Koli Adedi
                  </label>
                  <input
                    id="visit-packages"
                    type="number"
                    min={1}
                    value={formState.packageCount}
                    onChange={(e) =>
                      setFormState({ ...formState, packageCount: Number(e.target.value) })
                    }
                    className="w-full h-9 px-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                  {formErrors.packageCount && (
                    <p className="mt-1 text-[11px] text-red-600">{formErrors.packageCount}</p>
                  )}
                </div>
              </div>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setShowAdvanced((v) => !v)}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-slate-800"
                >
                  {showAdvanced ? (
                    <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>Gelişmiş Seçenekler (Öncelik, Not)</span>
                </button>

                {showAdvanced && (
                  <div className="mt-2.5 pt-2.5 border-t border-slate-100 space-y-2.5">
                    <div>
                      <label htmlFor="visit-priority" className="block font-medium text-slate-700 mb-1">
                        Öncelik
                      </label>
                      <select
                        id="visit-priority"
                        value={priority}
                        onChange={(e) => setPriority(e.target.value as 'Normal' | 'Öncelikli')}
                        className="w-full h-8 px-2 border border-slate-200 rounded-lg bg-white"
                      >
                        <option value="Normal">Normal</option>
                        <option value="Öncelikli">Öncelikli</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="visit-notes" className="block font-medium text-slate-700 mb-1">
                        Operasyon Notu
                      </label>
                      <input
                        id="visit-notes"
                        type="text"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Teslimat veya kapı bilgisi..."
                        className="w-full h-8 px-2.5 border border-slate-200 rounded-lg"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-3.5 py-2 rounded-lg border border-slate-200 text-slate-700 font-medium hover:bg-slate-50"
                >
                  Vazgeç
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-orange-600 hover:bg-orange-700 text-white font-medium"
                >
                  Planı Oluştur
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Ziyaret Planını Sil"
        description={
          deleteTarget
            ? `${
                customersById[deleteTarget.customerId]?.name ?? 'Müşteri'
              } (${deleteTarget.plannedTime}) ziyaret kaydını silmek istediğinize emin misiniz?`
            : ''
        }
        confirmLabel="Evet, Sil"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            onDeleteVisit(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
      />
    </div>
  );
}
