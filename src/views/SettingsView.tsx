import { useState } from 'react';
import { Plus, Save } from 'lucide-react';
import type { Company, CompanySettings } from '../types/cyroute';

interface SettingsViewProps {
  company: Company;
  settings: CompanySettings;
  onSaveCompany: (updated: Company) => void;
  onSaveSettings: (updated: CompanySettings) => void;
}

type SettingsTab =
  | 'company'
  | 'users'
  | 'hours'
  | 'rules'
  | 'notifications'
  | 'gps';

export function SettingsView({
  company,
  settings,
  onSaveCompany,
  onSaveSettings,
}: SettingsViewProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>('company');
  const [companyForm, setCompanyForm] = useState<Company>(company);
  const [settingsForm, setSettingsForm] = useState<CompanySettings>(settings);

  const [users, setUsers] = useState([
    { id: 'u1', name: 'Ahmet Berke', email: 'ahmet@cyroute.demo', role: 'Yönetici' },
    { id: 'u2', name: 'Ceren Yıldız', email: 'ceren@cyroute.demo', role: 'Operasyon Sorumlusu' },
    { id: 'u3', name: 'Sinan Vural', email: 'sinan@cyroute.demo', role: 'İzleyici' },
  ]);
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState('Operasyon Sorumlusu');

  const tabs: Array<{ id: SettingsTab; label: string }> = [
    { id: 'company', label: 'Şirket Bilgileri' },
    { id: 'users', label: 'Kullanıcılar ve Roller' },
    { id: 'hours', label: 'Çalışma Saatleri' },
    { id: 'rules', label: 'Ziyaret Kuralları' },
    { id: 'notifications', label: 'Bildirim Tercihleri' },
    { id: 'gps', label: 'Harita ve GPS' },
  ];

  const handleInviteUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserEmail.trim()) return;
    setUsers((prev) => [
      ...prev,
      {
        id: `u-${Date.now()}`,
        name: newUserEmail.split('@')[0],
        email: newUserEmail.trim(),
        role: newUserRole,
      },
    ]);
    setNewUserEmail('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Settings Sub-Navigation */}
      <div className="lg:col-span-3 bg-white border border-slate-200 rounded-xl p-2 space-y-0.5">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
              activeTab === tab.id
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Settings Content */}
      <div className="lg:col-span-9 bg-white border border-slate-200 rounded-xl p-5">
        {activeTab === 'company' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSaveCompany(companyForm);
            }}
            className="space-y-4 max-w-lg text-xs"
          >
            <h2 className="text-sm font-semibold text-slate-900">Şirket Bilgileri</h2>
            <div>
              <label htmlFor="set-co-name" className="block font-medium text-slate-700 mb-1">
                Şirket Ünvanı
              </label>
              <input
                id="set-co-name"
                type="text"
                value={companyForm.name}
                onChange={(e) => setCompanyForm({ ...companyForm, name: e.target.value })}
                className="w-full h-9 px-3 border border-slate-200 rounded-lg"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="set-co-tax" className="block font-medium text-slate-700 mb-1">
                  Vergi No
                </label>
                <input
                  id="set-co-tax"
                  type="text"
                  value={companyForm.taxId}
                  onChange={(e) => setCompanyForm({ ...companyForm, taxId: e.target.value })}
                  className="w-full h-9 px-3 border border-slate-200 rounded-lg font-mono"
                />
              </div>
              <div>
                <label htmlFor="set-co-phone" className="block font-medium text-slate-700 mb-1">
                  Telefon
                </label>
                <input
                  id="set-co-phone"
                  type="text"
                  value={companyForm.phone}
                  onChange={(e) => setCompanyForm({ ...companyForm, phone: e.target.value })}
                  className="w-full h-9 px-3 border border-slate-200 rounded-lg font-mono"
                />
              </div>
            </div>
            <div>
              <label htmlFor="set-co-depot" className="block font-medium text-slate-700 mb-1">
                Merkez Depo Adresi
              </label>
              <input
                id="set-co-depot"
                type="text"
                value={companyForm.depotAddress}
                onChange={(e) => setCompanyForm({ ...companyForm, depotAddress: e.target.value })}
                className="w-full h-9 px-3 border border-slate-200 rounded-lg"
              />
            </div>
            <button
              type="submit"
              className="h-9 px-4 rounded-lg bg-orange-600 hover:bg-orange-700 text-white font-medium inline-flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Değişiklikleri Kaydet</span>
            </button>
          </form>
        )}

        {activeTab === 'users' && (
          <div className="space-y-4 text-xs">
            <h2 className="text-sm font-semibold text-slate-900">Kullanıcılar ve Roller</h2>
            <form onSubmit={handleInviteUser} className="flex flex-wrap gap-2">
              <input
                type="email"
                value={newUserEmail}
                onChange={(e) => setNewUserEmail(e.target.value)}
                placeholder="kullanici@sirket.com"
                aria-label="Yeni kullanıcı e-postası"
                className="flex-1 min-w-[200px] h-9 px-3 border border-slate-200 rounded-lg"
              />
              <select
                value={newUserRole}
                onChange={(e) => setNewUserRole(e.target.value)}
                aria-label="Kullanıcı rolü"
                className="h-9 px-2.5 border border-slate-200 rounded-lg bg-white"
              >
                <option value="Yönetici">Yönetici</option>
                <option value="Operasyon Sorumlusu">Operasyon Sorumlusu</option>
                <option value="İzleyici">İzleyici</option>
              </select>
              <button
                type="submit"
                className="h-9 px-3.5 rounded-lg bg-slate-900 text-white font-medium inline-flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Kullanıcı Ekle</span>
              </button>
            </form>

            <div className="border border-slate-200 rounded-xl divide-y divide-slate-100">
              {users.map((u) => (
                <div key={u.id} className="px-4 py-3 flex items-center justify-between">
                  <div>
                    <div className="font-medium text-slate-900">{u.name}</div>
                    <div className="text-[11px] text-slate-500">{u.email}</div>
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium">
                    {u.role}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'hours' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSaveSettings(settingsForm);
            }}
            className="space-y-4 max-w-md text-xs"
          >
            <h2 className="text-sm font-semibold text-slate-900">Çalışma Saatleri</h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="set-start" className="block font-medium text-slate-700 mb-1">
                  Vardiya Başlangıcı
                </label>
                <input
                  id="set-start"
                  type="time"
                  value={settingsForm.workStart}
                  onChange={(e) => setSettingsForm({ ...settingsForm, workStart: e.target.value })}
                  className="w-full h-9 px-2.5 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label htmlFor="set-end" className="block font-medium text-slate-700 mb-1">
                  Vardiya Bitişi
                </label>
                <input
                  id="set-end"
                  type="time"
                  value={settingsForm.workEnd}
                  onChange={(e) => setSettingsForm({ ...settingsForm, workEnd: e.target.value })}
                  className="w-full h-9 px-2.5 border border-slate-200 rounded-lg"
                />
              </div>
            </div>
            <div>
              <label htmlFor="set-break" className="block font-medium text-slate-700 mb-1">
                Günlük Mola Süresi (dk)
              </label>
              <input
                id="set-break"
                type="number"
                value={settingsForm.breakMinutes}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, breakMinutes: Number(e.target.value) })
                }
                className="w-full h-9 px-2.5 border border-slate-200 rounded-lg"
              />
            </div>
            <button
              type="submit"
              className="h-9 px-4 rounded-lg bg-orange-600 hover:bg-orange-700 text-white font-medium inline-flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Kaydet</span>
            </button>
          </form>
        )}

        {activeTab === 'rules' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSaveSettings(settingsForm);
            }}
            className="space-y-4 max-w-md text-xs"
          >
            <h2 className="text-sm font-semibold text-slate-900">Ziyaret Kuralları</h2>
            <div>
              <label htmlFor="set-delay" className="block font-medium text-slate-700 mb-1">
                Gecikme Eşiği (dakika)
              </label>
              <input
                id="set-delay"
                type="number"
                value={settingsForm.delayThresholdMinutes}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    delayThresholdMinutes: Number(e.target.value),
                  })
                }
                className="w-full h-9 px-2.5 border border-slate-200 rounded-lg"
              />
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={settingsForm.requireSignatureOnDelivery}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    requireSignatureOnDelivery: e.target.checked,
                  })
                }
                className="rounded border-slate-300 text-orange-600"
              />
              <span>Teslimatta dijital imza zorunlu olsun</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={settingsForm.requirePhotoOnDelivery}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    requirePhotoOnDelivery: e.target.checked,
                  })
                }
                className="rounded border-slate-300 text-orange-600"
              />
              <span>Teslimatta fotoğraf zorunlu olsun</span>
            </label>
            <button
              type="submit"
              className="h-9 px-4 rounded-lg bg-orange-600 hover:bg-orange-700 text-white font-medium inline-flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Kuralları Kaydet</span>
            </button>
          </form>
        )}

        {activeTab === 'notifications' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSaveSettings(settingsForm);
            }}
            className="space-y-3.5 max-w-md text-xs"
          >
            <h2 className="text-sm font-semibold text-slate-900">Bildirim Tercihleri</h2>
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={settingsForm.notifyOnDelay}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, notifyOnDelay: e.target.checked })
                }
                className="rounded border-slate-300 text-orange-600"
              />
              <span>Ziyaret geciktiğinde anlık uyarı gönder</span>
            </label>
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={settingsForm.notifyOnOfflineGps}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, notifyOnOfflineGps: e.target.checked })
                }
                className="rounded border-slate-300 text-orange-600"
              />
              <span>Araç GPS sinyali kesildiğinde uyar</span>
            </label>
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={settingsForm.dailySummaryEmail}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, dailySummaryEmail: e.target.checked })
                }
                className="rounded border-slate-300 text-orange-600"
              />
              <span>Gün sonu operasyon özetini e-posta ile gönder</span>
            </label>
            <div className="pt-2">
              <button
                type="submit"
                className="h-9 px-4 rounded-lg bg-orange-600 hover:bg-orange-700 text-white font-medium inline-flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Tercihleri Kaydet</span>
              </button>
            </div>
          </form>
        )}

        {activeTab === 'gps' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSaveSettings(settingsForm);
            }}
            className="space-y-4 max-w-md text-xs"
          >
            <h2 className="text-sm font-semibold text-slate-900">Harita ve GPS Ayarları</h2>
            <div>
              <label htmlFor="set-ping" className="block font-medium text-slate-700 mb-1">
                GPS Konum Güncelleme Aralığı (saniye)
              </label>
              <input
                id="set-ping"
                type="number"
                value={settingsForm.gpsPingSeconds}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, gpsPingSeconds: Number(e.target.value) })
                }
                className="w-full h-9 px-2.5 border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label htmlFor="set-stale" className="block font-medium text-slate-700 mb-1">
                Eski Konum Uyarı Eşiği (dakika)
              </label>
              <input
                id="set-stale"
                type="number"
                value={settingsForm.staleThresholdMinutes}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    staleThresholdMinutes: Number(e.target.value),
                  })
                }
                className="w-full h-9 px-2.5 border border-slate-200 rounded-lg"
              />
            </div>
            <button
              type="submit"
              className="h-9 px-4 rounded-lg bg-orange-600 hover:bg-orange-700 text-white font-medium inline-flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Ayarları Kaydet</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
