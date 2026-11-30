import { Download, Printer } from 'lucide-react';
import type { Customer, Driver, VisitPlan } from '../types/cyroute';
import { buildVisitsCsv } from '../utils/cyrouteLogic';

interface ReportsViewProps {
  companyName: string;
  visits: VisitPlan[];
  drivers: Driver[];
  customers: Customer[];
  customersById: Record<string, Customer>;
  driversById: Record<string, Driver>;
  onExportToast: (message: string) => void;
}

export function ReportsView({
  companyName,
  visits,
  drivers,
  customers,
  customersById,
  driversById,
  onExportToast,
}: ReportsViewProps) {
  const validVisits = visits.filter((v) => v.status !== 'İptal edildi');
  const completedCount = validVisits.filter((v) => v.status === 'Tamamlandı').length;
  const delayedCount = validVisits.filter(
    (v) => v.status === 'Gecikti' || v.delayMinutes > 0
  ).length;
  const completionPct =
    validVisits.length === 0 ? 0 : Math.round((completedCount / validVisits.length) * 100);
  const totalPackages = validVisits.reduce((acc, v) => acc + v.packageCount, 0);

  const weeklyBars = [
    { day: 'Pzt', completed: 14, delayed: 1 },
    { day: 'Sal', completed: 16, delayed: 2 },
    { day: 'Çar', completed: Math.max(completedCount, 6), delayed: Math.max(delayedCount, 1) },
    { day: 'Per', completed: 12, delayed: 0 },
    { day: 'Cum', completed: 15, delayed: 1 },
  ];

  const frequencyGroups = [
    { label: 'Günlük', count: customers.filter((c) => c.frequency === 'Günlük').length },
    { label: 'Haftalık', count: customers.filter((c) => c.frequency === 'Haftalık').length },
    {
      label: '2 Haftada Bir',
      count: customers.filter((c) => c.frequency === '2 Haftada Bir').length,
    },
    { label: 'Aylık', count: customers.filter((c) => c.frequency === 'Aylık').length },
  ];

  const handleDownloadCsv = () => {
    const csv = buildVisitsCsv(visits, customersById, driversById);
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cyroute-rapor-${companyName.toLowerCase().replace(/\s+/g, '-')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onExportToast('Excel (CSV) raporu indirildi.');
  };

  const handlePrint = () => {
    window.print();
    onExportToast('PDF yazdırma penceresi açıldı.');
  };

  return (
    <div className="space-y-6">
      {/* Export Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 no-print">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Operasyon Raporları</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {companyName} için ziyaret tamamlama, gecikme ve teslimat özeti.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="h-9 px-3.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 inline-flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Excel (CSV) İndir</span>
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="h-9 px-3.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs font-medium text-white inline-flex items-center gap-1.5 transition-colors"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            <span>PDF Dışa Aktar</span>
          </button>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="bg-white border border-slate-200 rounded-xl grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
        <div className="p-4">
          <div className="text-xs text-slate-500">Ziyaret Tamamlama Oranı</div>
          <div className="mt-1.5 text-2xl font-semibold text-emerald-700 tabular-nums">
            %{completionPct}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-slate-500">Geciken Ziyaretler</div>
          <div className="mt-1.5 text-2xl font-semibold text-red-600 tabular-nums">
            {delayedCount}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-slate-500">Toplam Teslimat Hacmi</div>
          <div className="mt-1.5 text-2xl font-semibold text-slate-900 tabular-nums">
            {totalPackages} koli
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-slate-500">Aktif Müşteri Sayısı</div>
          <div className="mt-1.5 text-2xl font-semibold text-slate-900 tabular-nums">
            {customers.length}
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Weekly Completion vs Delay Chart */}
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-900">
              Haftalık Ziyaret & Gecikme Dağılımı
            </h3>
            <div className="flex items-center gap-3 text-[11px] text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-slate-900" aria-hidden="true" />
                Tamamlanan
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-red-500" aria-hidden="true" />
                Geciken
              </span>
            </div>
          </div>

          <div className="h-48 flex items-end justify-between gap-4 pt-4 border-b border-slate-100">
            {weeklyBars.map((item) => {
              const compHeight = Math.min(100, item.completed * 5);
              const delHeight = Math.min(100, item.delayed * 12);
              return (
                <div key={item.day} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <div className="w-full flex items-end justify-center gap-1.5 h-36">
                    <div
                      className="w-5 rounded-t bg-slate-900 transition-all"
                      style={{ height: `${compHeight}%` }}
                      title={`Tamamlanan: ${item.completed}`}
                    />
                    <div
                      className="w-3 rounded-t bg-red-500 transition-all"
                      style={{ height: `${Math.max(delHeight, item.delayed > 0 ? 8 : 0)}%` }}
                      title={`Geciken: ${item.delayed}`}
                    />
                  </div>
                  <span className="text-xs font-medium text-slate-600 pb-2">{item.day}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Driver Performance */}
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-slate-900 mb-4">
            Şoför Performans Özeti (Zamanında Teslimat)
          </h3>
          <div className="space-y-3.5">
            {drivers.slice(0, 5).map((drv) => (
              <div key={drv.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-800">{drv.name}</span>
                  <span className="font-mono tabular-nums text-slate-600">
                    %{drv.onTimeRatePct} · ort. {drv.avgVisitMinutes} dk
                  </span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-orange-600 rounded-full"
                    style={{ width: `${drv.onTimeRatePct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Customer Visit Frequency & Delivery Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-slate-900 mb-3">
            Müşteri Ziyaret Sıklığı
          </h3>
          <div className="divide-y divide-slate-100 text-xs">
            {frequencyGroups.map((g) => (
              <div key={g.label} className="py-2.5 flex items-center justify-between">
                <span className="text-slate-600">{g.label}</span>
                <span className="font-mono tabular-nums font-semibold text-slate-900">
                  {g.count} müşteri
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200">
            <h3 className="text-sm font-semibold text-slate-900">Teslimat Özeti</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-medium text-slate-500">
                  <th className="py-2 px-4">Kod</th>
                  <th className="py-2 px-4">Müşteri</th>
                  <th className="py-2 px-4">Şoför</th>
                  <th className="py-2 px-4 text-right">Koli</th>
                  <th className="py-2 px-4">Durum</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {validVisits.slice(0, 6).map((v) => (
                  <tr key={v.id}>
                    <td className="py-2.5 px-4 font-mono text-slate-500">{v.id}</td>
                    <td className="py-2.5 px-4 font-medium text-slate-900">
                      {customersById[v.customerId]?.name ?? '-'}
                    </td>
                    <td className="py-2.5 px-4 text-slate-700">
                      {driversById[v.driverId]?.name ?? '-'}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                      {v.packageCount}
                    </td>
                    <td className="py-2.5 px-4 text-slate-700">{v.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
