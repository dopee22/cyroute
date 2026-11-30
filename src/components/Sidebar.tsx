import { useState } from 'react';
import {
  BarChart3,
  Building2,
  CalendarClock,
  Check,
  ChevronDown,
  ChevronsLeft,
  ChevronsRight,
  LayoutDashboard,
  MapPin,
  Settings,
  Truck,
  Users,
  UserSquare2,
  X,
} from 'lucide-react';
import type { Company, NavSection } from '../types/cyroute';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  companies: Company[];
  activeCompany: Company;
  onSelectCompany: (companyId: string) => void;
  delayedCount: number;
}

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'overview', label: 'Genel Bakış', icon: LayoutDashboard },
  { id: 'map', label: 'Canlı Harita', icon: MapPin },
  { id: 'visits', label: 'Ziyaret Planları', icon: CalendarClock },
  { id: 'customers', label: 'Müşteriler', icon: Users },
  { id: 'drivers', label: 'Şoförler', icon: UserSquare2 },
  { id: 'vehicles', label: 'Araçlar', icon: Truck },
  { id: 'reports', label: 'Raporlar', icon: BarChart3 },
  { id: 'settings', label: 'Ayarlar', icon: Settings },
];

export function Sidebar({
  activeSection,
  onSelectSection,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  companies,
  activeCompany,
  onSelectCompany,
  delayedCount,
}: SidebarProps) {
  const [companyMenuOpen, setCompanyMenuOpen] = useState(false);

  const handleNavClick = (id: NavSection) => {
    onSelectSection(id);
    onCloseMobile();
  };

  const sidebarBody = (isMobileDrawer: boolean) => {
    const isCompact = collapsed && !isMobileDrawer;

    return (
      <div className="flex flex-col h-full bg-white border-r border-slate-200 select-none">
        {/* Brand Header */}
        <div
          className={`flex items-center h-14 px-3.5 border-b border-slate-200/80 shrink-0 ${
            isCompact ? 'justify-center' : 'justify-between'
          }`}
        >
          <button
            type="button"
            onClick={() => handleNavClick('overview')}
            className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 rounded-md"
            aria-label="CyRoute Genel Bakış"
          >
            <div className="w-8 h-8 rounded-lg bg-[#0F172A] flex items-center justify-center shrink-0">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M4 17L10 7L15 13L20 6"
                  stroke="#F97316"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="20" cy="6" r="2.2" fill="#FFFFFF" />
                <circle cx="4" cy="17" r="2.2" fill="#F97316" />
              </svg>
            </div>
            {!isCompact && (
              <span className="font-semibold text-[16px] tracking-tight text-slate-900 whitespace-nowrap">
                CyRoute
              </span>
            )}
          </button>

          {isMobileDrawer ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Menüyü kapat"
              className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            !isCompact && (
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label="Kenar çubuğunu daralt"
                className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <ChevronsLeft className="w-4 h-4" />
              </button>
            )
          )}
        </div>

        {/* Navigation Links */}
        <nav aria-label="Ana menü" className="flex-1 overflow-y-auto px-2.5 py-3 space-y-0.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            const showDelayedCount = item.id === 'visits' && delayedCount > 0;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                title={isCompact ? item.label : undefined}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-[13.5px] font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 ${
                  isCompact ? 'justify-center' : 'justify-between'
                } ${
                  isActive
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-orange-400' : 'text-slate-500'
                    }`}
                    aria-hidden="true"
                  />
                  {!isCompact && <span className="truncate">{item.label}</span>}
                </span>
                {!isCompact && showDelayedCount && (
                  <span
                    className={`text-[11px] font-mono tabular-nums px-1.5 py-0.5 rounded ${
                      isActive
                        ? 'bg-orange-500/20 text-orange-200'
                        : 'bg-red-50 text-red-700'
                    }`}
                  >
                    {delayedCount}
                  </span>
                )}
              </button>
            );
          })}

          {isCompact && !isMobileDrawer && (
            <div className="pt-2 flex justify-center">
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label="Kenar çubuğunu genişlet"
                className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <ChevronsRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </nav>

        {/* Bottom Company Switcher & User Profile */}
        <div className="p-2.5 border-t border-slate-200/80 space-y-2 relative">
          <div className="relative">
            <button
              type="button"
              onClick={() => setCompanyMenuOpen((prev) => !prev)}
              aria-expanded={companyMenuOpen}
              aria-label="Şirket seçimi"
              className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg border border-slate-200 bg-slate-50/70 hover:bg-slate-100/80 transition-colors text-left ${
                isCompact ? 'justify-center' : 'justify-between'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-6 h-6 rounded bg-orange-600 text-white text-[11px] font-semibold flex items-center justify-center shrink-0">
                  {activeCompany.shortCode}
                </div>
                {!isCompact && (
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      {activeCompany.name}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {activeCompany.regionLabel}
                    </div>
                  </div>
                )}
              </div>
              {!isCompact && (
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
              )}
            </button>

            {companyMenuOpen && (
              <div
                role="menu"
                aria-label="Şirket listesi"
                className={`absolute bottom-full mb-1.5 bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 z-40 ${
                  isCompact ? 'left-0 w-60' : 'left-0 right-0'
                }`}
              >
                <div className="px-3 py-1 flex items-center justify-between text-[11px] text-slate-400">
                  <span>Şirketler</span>
                  <span>Demo veri</span>
                </div>
                {companies.map((company) => {
                  const selected = company.id === activeCompany.id;
                  return (
                    <button
                      key={company.id}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        onSelectCompany(company.id);
                        setCompanyMenuOpen(false);
                      }}
                      className="w-full flex items-center justify-between gap-2 px-3 py-2 text-left text-xs hover:bg-slate-50 transition-colors"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                        <div className="min-w-0">
                          <div className="font-medium text-slate-900 truncate">{company.name}</div>
                          <div className="text-[11px] text-slate-500 truncate">{company.regionLabel}</div>
                        </div>
                      </div>
                      {selected && <Check className="w-3.5 h-3.5 text-orange-600 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* User Profile */}
          <div
            className={`flex items-center gap-2.5 px-2 py-1.5 ${
              isCompact ? 'justify-center' : ''
            }`}
          >
            <div className="w-7 h-7 rounded-full bg-slate-900 text-white text-[11px] font-medium flex items-center justify-center shrink-0">
              AB
            </div>
            {!isCompact && (
              <div className="min-w-0">
                <div className="text-xs font-medium text-slate-900 truncate">Ahmet Berke</div>
                <div className="text-[11px] text-slate-500 truncate">Operasyon Yöneticisi</div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 transition-[width] duration-200 ${
          collapsed ? 'w-[68px]' : 'w-[240px]'
        }`}
      >
        <div className="sticky top-0 h-screen">{sidebarBody(false)}</div>
      </aside>

      {/* Mobile Drawer Backdrop + Panel */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-[264px] max-w-[82vw] h-full z-10">
            {sidebarBody(true)}
          </aside>
        </div>
      )}
    </>
  );
}
