import { useState } from 'react';
import {
  CheckCircle2,
  Mail,
  MapPin,
  MoreHorizontal,
  Phone,
  Plus,
  Search,
  User,
  X,
} from 'lucide-react';
import type {
  Customer,
  Driver,
  Vehicle,
  VisitFrequency,
  VisitPlan,
} from '../types/cyroute';
import { filterCustomers } from '../utils/cyrouteLogic';
import { LiveFleetMap } from '../components/LiveFleetMap';
import { VisitStatusBadge } from '../components/StatusBadge';
import { TableSkeleton } from '../components/TableSkeleton';

interface CustomersViewProps {
  companyId: string;
  customers: Customer[];
  drivers: Driver[];
  vehiclesById: Record<string, Vehicle>;
  driversById: Record<string, Driver>;
  visits: VisitPlan[];
  isLoading?: boolean;
  onCreateCustomer: (data: {
    name: string;
    region: string;
    district: string;
    address: string;
    contactName: string;
    phone: string;
    frequency: VisitFrequency;
  }) => void;
  onUpdateCustomerRules: (
    customerId: string,
    rules: Customer['rules']
  ) => void;
  onQuickPlanVisit?: (customerId: string) => void;
}

export function CustomersView({
  companyId,
  customers,
  drivers,
  vehiclesById,
  driversById,
  visits,
  isLoading = false,
  onCreateCustomer,
  onUpdateCustomerRules,
  onQuickPlanVisit,
}: CustomersViewProps) {
  const [search, setSearch] = useState('');
  const [regionFilter, setRegionFilter] = useState('Tümü');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [detailTab, setDetailTab] = useState<'visits' | 'rules' | 'deliveries'>('visits');

  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [region, setRegion] = useState('Avrupa Yakası');
  const [district, setDistrict] = useState('');
  const [address, setAddress] = useState('');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [frequency, setFrequency] = useState<VisitFrequency>('Haftalık');
  const [formError, setFormError] = useState('');

  const regions = ['Tümü', ...Array.from(new Set(customers.map((c) => c.region)))];
  const filtered = filterCustomers(customers, search, regionFilter);
  const selectedCustomer = customers.find((c) => c.id === selectedId) ?? null;

  const customerVisits = selectedCustomer
    ? visits.filter((v) => v.customerId === selectedCustomer.id)
    : [];

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !district.trim() || !phone.trim()) {
      setFormError('Müşteri adı, ilçe ve telefon alanları zorunludur.');
      return;
    }
    onCreateCustomer({
      name: name.trim(),
      region,
      district: district.trim(),
      address: address.trim() || `${district.trim()} Merkez`,
      contactName: contactName.trim() || 'Yetkili Belirtilmedi',
      phone: phone.trim(),
      frequency,
    });
    setName('');
    setDistrict('');
    setAddress('');
    setContactName('');
    setPhone('');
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
              placeholder="Müşteri, ilçe veya yetkili ara..."
              aria-label="Müşteri ara"
              className="w-full h-8 pl-8 pr-3 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white"
            />
          </div>

          <select
            aria-label="Bölge filtresi"
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value)}
            className="h-8 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            {regions.map((r) => (
              <option key={r} value={r}>
                {r === 'Tümü' ? 'Tüm Bölgeler' : r}
              </option>
            ))}
          </select>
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
          <span>Yeni Müşteri</span>
        </button>
      </div>

      {/* Customer List Table */}
      {isLoading ? (
        <TableSkeleton rows={5} columns={5} />
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-visible">
          {filtered.length === 0 ? (
            <div className="p-10 text-center space-y-2.5">
              <p className="text-sm font-medium text-slate-900">Müşteri kaydı bulunamadı</p>
              <p className="text-xs text-slate-500">
                Arama kriterini temizleyin veya yeni müşteri ekleyin.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setRegionFilter('Tümü');
                }}
                className="px-3 py-1.5 text-xs font-medium text-orange-600 hover:text-orange-700"
              >
                Filtreleri Temizle
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-medium text-slate-500">
                    <th className="py-2.5 px-4">Müşteri Adı</th>
                    <th className="py-2.5 px-4">Konum</th>
                    <th className="py-2.5 px-4">Ziyaret Sıklığı</th>
                    <th className="py-2.5 px-4">Son Ziyaret</th>
                    <th className="py-2.5 px-4">Sonraki Ziyaret</th>
                    <th className="py-2.5 px-4 text-right">İşlem</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filtered.map((customer) => {
                    const isSelected = customer.id === selectedId;
                    const menuOpen = openMenuId === customer.id;
                    return (
                      <tr
                        key={customer.id}
                        className={`transition-colors ${
                          isSelected ? 'bg-orange-50/50' : 'hover:bg-slate-50/70'
                        }`}
                      >
                        <td className="py-3 px-4">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedId(customer.id);
                              setDetailTab('visits');
                            }}
                            className="text-left font-medium text-slate-900 hover:text-orange-600 focus-visible:outline-none focus-visible:underline"
                          >
                            {customer.name}
                          </button>
                          <div className="text-[11px] text-slate-500">{customer.contactName}</div>
                        </td>
                        <td className="py-3 px-4 text-slate-700">
                          <div>{customer.district}</div>
                          <div className="text-[11px] text-slate-400">{customer.region}</div>
                        </td>
                        <td className="py-3 px-4 text-slate-700">{customer.frequency}</td>
                        <td className="py-3 px-4 font-mono tabular-nums text-slate-600">
                          {customer.lastVisitDate}
                        </td>
                        <td className="py-3 px-4 font-mono tabular-nums text-slate-900 font-medium">
                          {customer.nextVisitDate}
                        </td>
                        <td className="py-3 px-4 text-right relative">
                          <button
                            type="button"
                            onClick={() => setOpenMenuId(menuOpen ? null : customer.id)}
                            aria-label={`${customer.name} hızlı işlemler`}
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
                                  setSelectedId(customer.id);
                                  setDetailTab('visits');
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
                                  setSelectedId(customer.id);
                                  setDetailTab('rules');
                                  setOpenMenuId(null);
                                }}
                                className="w-full px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-50"
                              >
                                Ziyaret Kuralları
                              </button>
                              {onQuickPlanVisit && (
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    onQuickPlanVisit(customer.id);
                                    setOpenMenuId(null);
                                  }}
                                  className="w-full px-3 py-1.5 text-xs text-orange-600 hover:bg-orange-50"
                                >
                                  Ziyaret Planla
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

      {/* Customer Detail Slide-Over Drawer */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/35" role="dialog" aria-modal="true" aria-label={`Müşteri detayı: ${selectedCustomer.name}`}>
          <div className="w-full max-w-xl bg-white h-full border-l border-slate-200 shadow-2xl flex flex-col overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-slate-900">{selectedCustomer.name}</h2>
                <div className="text-xs text-slate-500 mt-0.5">
                  {selectedCustomer.region} · {selectedCustomer.district} · {selectedCustomer.frequency}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label="Detay panelini kapat"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {/* Contact Information */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2 text-slate-700">
                  <User className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                  <span>{selectedCustomer.contactName}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700 font-mono">
                  <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                  <span>{selectedCustomer.phone}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                  <span className="truncate">{selectedCustomer.email}</span>
                </div>
                <div className="flex items-start gap-2 text-slate-700">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{selectedCustomer.address}</span>
                </div>
              </div>

              {/* Mini Map Location */}
              <div>
                <div className="text-xs font-semibold text-slate-900 mb-2">Harita Konumu</div>
                <LiveFleetMap
                  companyId={companyId}
                  drivers={drivers}
                  customers={[selectedCustomer]}
                  vehiclesById={vehiclesById}
                  selectedDriverId={null}
                  onSelectDriver={() => {}}
                  focusCustomer={selectedCustomer}
                  heightClass="h-[190px]"
                  compact
                />
              </div>

              {/* Detail Tabs */}
              <div>
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg mb-3">
                  <button
                    type="button"
                    onClick={() => setDetailTab('visits')}
                    className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors ${
                      detailTab === 'visits'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Ziyaret Geçmişi
                  </button>
                  <button
                    type="button"
                    onClick={() => setDetailTab('rules')}
                    className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors ${
                      detailTab === 'rules'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Ziyaret Kuralları
                  </button>
                  <button
                    type="button"
                    onClick={() => setDetailTab('deliveries')}
                    className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors ${
                      detailTab === 'deliveries'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Teslimat Geçmişi
                  </button>
                </div>

                {detailTab === 'visits' && (
                  <div className="border border-slate-200 rounded-xl divide-y divide-slate-100">
                    {customerVisits.length === 0 ? (
                      <div className="p-5 text-center text-xs text-slate-500">
                        Kayıtlı ziyaret geçmişi yok.
                      </div>
                    ) : (
                      customerVisits.map((v) => (
                        <div key={v.id} className="px-3.5 py-2.5 flex items-center justify-between text-xs">
                          <div>
                            <div className="font-medium text-slate-900">
                              {driversById[v.driverId]?.name ?? '-'}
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

                {detailTab === 'rules' && (
                  <div className="border border-slate-200 rounded-xl p-4 space-y-3 text-xs">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <span className="text-slate-500 block">Teslimat Saat Aralığı</span>
                        <span className="font-mono font-semibold text-slate-900 mt-0.5 block">
                          {selectedCustomer.rules.timeWindowStart} – {selectedCustomer.rules.timeWindowEnd}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Tercih Edilen Şoför</span>
                        <span className="font-medium text-slate-900 mt-0.5 block">
                          {selectedCustomer.rules.preferredDriverId
                            ? driversById[selectedCustomer.rules.preferredDriverId]?.name ?? '-'
                            : 'Belirtilmedi'}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3 pt-2 border-t border-slate-100">
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedCustomer.rules.requireSignature}
                          onChange={(e) =>
                            onUpdateCustomerRules(selectedCustomer.id, {
                              ...selectedCustomer.rules,
                              requireSignature: e.target.checked,
                            })
                          }
                          className="rounded border-slate-300 text-orange-600 focus:ring-orange-500"
                        />
                        <span className="text-slate-700">Teslimat imzası zorunlu</span>
                      </label>
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedCustomer.rules.requirePhoto}
                          onChange={(e) =>
                            onUpdateCustomerRules(selectedCustomer.id, {
                              ...selectedCustomer.rules,
                              requirePhoto: e.target.checked,
                            })
                          }
                          className="rounded border-slate-300 text-orange-600 focus:ring-orange-500"
                        />
                        <span className="text-slate-700">İrsaliye fotoğrafı zorunlu</span>
                      </label>
                    </div>

                    {selectedCustomer.rules.notes && (
                      <div className="pt-2 border-t border-slate-100 text-slate-600">
                        <span className="font-medium text-slate-800">Not: </span>
                        {selectedCustomer.rules.notes}
                      </div>
                    )}
                  </div>
                )}

                {detailTab === 'deliveries' && (
                  <div className="border border-slate-200 rounded-xl divide-y divide-slate-100">
                    {selectedCustomer.deliveryHistory.length === 0 ? (
                      <div className="p-5 text-center text-xs text-slate-500">
                        Henüz teslimat kaydı yok.
                      </div>
                    ) : (
                      selectedCustomer.deliveryHistory.map((d) => (
                        <div key={d.id} className="px-3.5 py-2.5 flex items-center justify-between text-xs">
                          <div>
                            <div className="font-medium text-slate-900">{d.driverName}</div>
                            <div className="text-[11px] font-mono text-slate-500">
                              {d.date} · {d.packages} koli
                            </div>
                          </div>
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{d.status}</span>
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* New Customer Modal */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-customer-title"
        >
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200">
              <h2 id="new-customer-title" className="text-sm font-semibold text-slate-900">
                Yeni Müşteri Ekle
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
            <form onSubmit={handleCreateSubmit} className="p-5 space-y-3 text-xs">
              <div>
                <label htmlFor="cust-name" className="block font-medium text-slate-700 mb-1">
                  Müşteri Adı
                </label>
                <input
                  id="cust-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Örn: Marmara Gıda Market"
                  className="w-full h-9 px-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="cust-region" className="block font-medium text-slate-700 mb-1">
                    Bölge
                  </label>
                  <select
                    id="cust-region"
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className="w-full h-9 px-2 border border-slate-200 rounded-lg bg-white"
                  >
                    <option value="Avrupa Yakası">Avrupa Yakası</option>
                    <option value="Anadolu Yakası">Anadolu Yakası</option>
                    <option value="Kocaeli">Kocaeli</option>
                    <option value="İzmir Kuzey">İzmir Kuzey</option>
                    <option value="Ankara Batı">Ankara Batı</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="cust-district" className="block font-medium text-slate-700 mb-1">
                    İlçe
                  </label>
                  <input
                    id="cust-district"
                    type="text"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    placeholder="Beşiktaş"
                    className="w-full h-9 px-2.5 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="cust-phone" className="block font-medium text-slate-700 mb-1">
                    Telefon
                  </label>
                  <input
                    id="cust-phone"
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0212 555 00 00"
                    className="w-full h-9 px-2.5 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label htmlFor="cust-freq" className="block font-medium text-slate-700 mb-1">
                    Ziyaret Sıklığı
                  </label>
                  <select
                    id="cust-freq"
                    value={frequency}
                    onChange={(e) => setFrequency(e.target.value as VisitFrequency)}
                    className="w-full h-9 px-2 border border-slate-200 rounded-lg bg-white"
                  >
                    <option value="Günlük">Günlük</option>
                    <option value="Haftalık">Haftalık</option>
                    <option value="2 Haftada Bir">2 Haftada Bir</option>
                    <option value="Aylık">Aylık</option>
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="cust-contact" className="block font-medium text-slate-700 mb-1">
                  Yetkili Kişi
                </label>
                <input
                  id="cust-contact"
                  type="text"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="İsteğe bağlı"
                  className="w-full h-9 px-2.5 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label htmlFor="cust-address" className="block font-medium text-slate-700 mb-1">
                  Açık Adres
                </label>
                <input
                  id="cust-address"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="İsteğe bağlı"
                  className="w-full h-9 px-2.5 border border-slate-200 rounded-lg"
                />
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
                  Müşteriyi Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
