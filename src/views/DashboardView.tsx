import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Navigation,
  Plus,
  Truck,
} from 'lucide-react';
import type {
  ActivityEvent,
  Customer,
  Driver,
  NavSection,
  Vehicle,
  VisitPlan,
} from '../types/cyroute';
import { computeDashboardMetrics } from '../utils/cyrouteLogic';
import { LiveFleetMap } from '../components/LiveFleetMap';
import { VisitStatusBadge } from '../components/StatusBadge';

interface DashboardViewProps {
  companyId: string;
  todayDate: string;
  visits: VisitPlan[];
  drivers: Driver[];
  customers: Customer[];
  vehiclesById: Record<string, Vehicle>;
  customersById: Record<string, Customer>;
  driversById: Record<string, Driver>;
  activities: ActivityEvent[];
  selectedMapDriverId: string | null;
  onSelectMapDriver: (id: string | null) => void;
  onNavigate: (section: NavSection) => void;
  onInspectDriver: (driverId: string) => void;
  onOpenNewVisit: () => void;
}

export function DashboardView({
  companyId,
  todayDate,
  visits,
  drivers,
  customers,
  vehiclesById,
  customersById,
  driversById,
  activities,
  selectedMapDriverId,
  onSelectMapDriver,
  onNavigate,
  onInspectDriver,
  onOpenNewVisit,
}: DashboardViewProps) {
  const metrics = computeDashboardMetrics(visits, drivers, todayDate);

  const todayVisits = visits.filter((v) => v.date === todayDate && v.status !== 'İptal edildi');
  const delayedVisits = todayVisits.filter((v) => v.status === 'Gecikti' || v.delayMinutes > 0);
  const completedVisits = todayVisits.filter((v) => v.status === 'Tamamlandı');

  const inProgressCount = todayVisits.filter(
    (v) => v.status === 'Yolda' || v.status === 'Başladı'
  ).length;
  const plannedCount = todayVisits.filter((v) => v.status === 'Planlandı').length;
  const strictDelayedCount = todayVisits.filter((v) => v.status === 'Gecikti').length;
  const deferredCount = todayVisits.filter(
    (v) => v.status === 'Ertelendi' || v.status === 'Mazeretli'
  ).length;

  return (
    <div className="space-y-6">
      {/* Top 4 Compact Metrics Strip */}
      <section aria-label="Günlük operasyon özeti">
        <div className="bg-white border border-slate-200 rounded-xl grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
          <div className="p-4 lg:px-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Bugünkü Ziyaretler</span>
              <Clock className="w-4 h-4 text-slate-400" aria-hidden="true" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-slate-900 tabular-nums">
                {metrics.todayTotal}
              </span>
              <span className="text-xs text-slate-500 tabular-nums">
                {plannedCount + inProgressCount} aktif/bekleyen
              </span>
            </div>
          </div>

          <div className="p-4 lg:px-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Tamamlanan</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" aria-hidden="true" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-slate-900 tabular-nums">
                {metrics.completedCount}
              </span>
              <span className="text-xs font-medium text-emerald-700 tabular-nums">
                %{metrics.completionRatePct} oran
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('visits')}
            className="p-4 lg:px-5 text-left hover:bg-slate-50/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Geciken</span>
              <AlertTriangle
                className={`w-4 h-4 ${
                  metrics.delayedCount > 0 ? 'text-red-600' : 'text-slate-400'
                }`}
                aria-hidden="true"
              />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span
                className={`text-2xl font-semibold tabular-nums ${
                  metrics.delayedCount > 0 ? 'text-red-600' : 'text-slate-900'
                }`}
              >
                {metrics.delayedCount}
              </span>
              <span className="text-xs text-slate-500">öncelikli kontrol</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('map')}
            className="p-4 lg:px-5 text-left hover:bg-slate-50/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Aktif Şoförler</span>
              <Truck className="w-4 h-4 text-orange-600" aria-hidden="true" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-slate-900 tabular-nums">
                {metrics.activeDriverCount}
                <span className="text-sm font-normal text-slate-400">
                  /{metrics.totalDriverCount}
                </span>
              </span>
              <span className="text-xs text-slate-500">sahada görevde</span>
            </div>
          </button>
        </div>
      </section>

      {/* Main Section: Live Operations Map + Progress & Recent Activities */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        <div className="xl:col-span-8 flex flex-col">
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="text-sm font-semibold text-slate-900">Operasyon Haritası</h2>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onOpenNewVisit}
                className="h-7 px-2.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Ziyaret Planla</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('map')}
                className="text-xs font-medium text-orange-600 hover:text-orange-700 inline-flex items-center gap-1"
              >
                <span>Canlı Harita</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
          <LiveFleetMap
            companyId={companyId}
            drivers={drivers}
            customers={customers}
            vehiclesById={vehiclesById}
            selectedDriverId={selectedMapDriverId}
            onSelectDriver={onSelectMapDriver}
            onInspectDriver={onInspectDriver}
            heightClass="h-[380px] lg:h-[430px]"
            compact
          />
        </div>

        {/* Right Column: Daily Visit Progress + Recent Activities */}
        <div className="xl:col-span-4 flex flex-col gap-4">
          {/* Daily Visit Progress */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-semibold text-slate-900">Günlük Ziyaret İlerlemesi</h2>
              <span className="text-xs font-mono tabular-nums font-semibold text-slate-900">
                %{metrics.completionRatePct}
              </span>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
              <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden flex">
                {metrics.todayTotal > 0 && (
                  <>
                    <div
                      className="bg-emerald-600 h-full"
                      style={{
                        width: `${(metrics.completedCount / metrics.todayTotal) * 100}%`,
                      }}
                    />
                    <div
                      className="bg-blue-600 h-full"
                      style={{
                        width: `${(inProgressCount / metrics.todayTotal) * 100}%`,
                      }}
                    />
                    <div
                      className="bg-red-500 h-full"
                      style={{
                        width: `${(strictDelayedCount / metrics.todayTotal) * 100}%`,
                      }}
                    />
                    <div
                      className="bg-amber-500 h-full"
                      style={{
                        width: `${(deferredCount / metrics.todayTotal) * 100}%`,
                      }}
                    />
                  </>
                )}
              </div>

              <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs pt-1">
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Tamamlanan</span>
                  <span className="font-mono tabular-nums font-medium text-emerald-700">
                    {metrics.completedCount}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Yolda / Başladı</span>
                  <span className="font-mono tabular-nums font-medium text-blue-700">
                    {inProgressCount}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Planlandı</span>
                  <span className="font-mono tabular-nums font-medium text-slate-700">
                    {plannedCount}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Geciken / Ert.</span>
                  <span className="font-mono tabular-nums font-medium text-red-600">
                    {strictDelayedCount + deferredCount}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Activities */}
          <div className="flex-1 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-semibold text-slate-900">Son Aktiviteler</h2>
              <span className="text-xs text-slate-400">Bugün</span>
            </div>
            <div className="flex-1 bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">
              {activities.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500">
                  Henüz operasyon hareketi bulunmuyor.
                </div>
              ) : (
                activities.slice(0, 4).map((act) => (
                  <div key={act.id} className="px-4 py-2.5 flex items-start gap-2.5">
                    <div className="mt-0.5 shrink-0">
                      {act.type === 'completed' && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                      )}
                      {act.type === 'delayed' && (
                        <AlertTriangle className="w-3.5 h-3.5 text-red-600" aria-hidden="true" />
                      )}
                      {act.type === 'started' && (
                        <Navigation className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
                      )}
                      {act.type === 'alert' && (
                        <Clock className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-medium text-slate-900 truncate">
                        {act.title}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">{act.subtitle}</div>
                    </div>
                    <span className="text-[11px] font-mono tabular-nums text-slate-400 shrink-0">
                      {act.time}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Section: Delayed Visits Priority + Completed Visits */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-6">
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="text-sm font-semibold text-slate-900">Geciken Ziyaretler</h2>
            <button
              type="button"
              onClick={() => onNavigate('visits')}
              className="text-xs font-medium text-orange-600 hover:text-orange-700 inline-flex items-center gap-1"
            >
              <span>Planlarda aç</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            {delayedVisits.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">
                Bugün için geciken ziyaret bulunmuyor.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {delayedVisits.map((visit) => {
                  const customer = customersById[visit.customerId];
                  const driver = driversById[visit.driverId];
                  return (
                    <div
                      key={visit.id}
                      className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-slate-50/70"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-900 truncate">
                          {customer?.name ?? '-'}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                          {driver?.name ?? '-'} · {customer?.district} · Planlanan {visit.plannedTime}
                        </div>
                      </div>
                      <div className="flex items-center gap-2.5 shrink-0">
                        {visit.delayMinutes > 0 && (
                          <span className="text-[11px] font-mono tabular-nums font-semibold text-red-600 bg-red-50 px-1.5 py-0.5 rounded">
                            +{visit.delayMinutes} dk
                          </span>
                        )}
                        <VisitStatusBadge status={visit.status} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="xl:col-span-6">
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="text-sm font-semibold text-slate-900">Son Tamamlananlar</h2>
            <span className="text-xs text-slate-400 tabular-nums">
              {completedVisits.length} teslimat
            </span>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            {completedVisits.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">
                Henüz tamamlanan ziyaret yok.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {completedVisits.slice(0, 4).map((visit) => {
                  const customer = customersById[visit.customerId];
                  const driver = driversById[visit.driverId];
                  return (
                    <div
                      key={visit.id}
                      className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-slate-50/70"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-900 truncate">
                          {customer?.name ?? '-'}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                          {driver?.name ?? '-'} · {visit.packageCount} koli
                        </div>
                      </div>
                      <div className="flex items-center gap-2.5 shrink-0">
                        <span className="text-[11px] font-mono tabular-nums text-slate-500">
                          {visit.actualTime ?? visit.plannedTime}
                        </span>
                        <VisitStatusBadge status={visit.status} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
