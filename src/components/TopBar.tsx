import { useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Calendar,
  ChevronDown,
  Info,
  Menu,
  Settings,
  User,
} from 'lucide-react';
import type {
  DateFilterOption,
  NavSection,
  NotificationItem,
} from '../types/cyroute';

interface TopBarProps {
  title: string;
  dateFilter: DateFilterOption;
  onDateFilterChange: (value: DateFilterOption) => void;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onOpenMobileMenu: () => void;
  onNavigate: (section: NavSection) => void;
  companyName: string;
}

const DATE_LABELS: Record<DateFilterOption, string> = {
  today: 'Bugün · 25 Kas',
  week: 'Bu Hafta',
  month: 'Bu Ay',
};

export function TopBar({
  title,
  dateFilter,
  onDateFilterChange,
  notifications,
  onMarkAllRead,
  onOpenMobileMenu,
  onNavigate,
  companyName,
}: TopBarProps) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <header className="sticky top-0 z-30 h-14 bg-white border-b border-slate-200/90 px-3 sm:px-4 lg:px-6 flex items-center justify-between gap-2 sm:gap-4 shrink-0">
      {/* Left: Mobile Menu + Page Title */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Menüyü aç"
          className="lg:hidden p-2 -ml-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-baseline gap-2.5 min-w-0">
          <h1 className="text-[15px] sm:text-[16px] font-semibold text-slate-900 tracking-tight truncate">
            {title}
          </h1>
          <span className="hidden sm:inline text-xs text-slate-400 truncate">
            · {companyName}
          </span>
        </div>
      </div>

      {/* Right: Date Filter, Notifications, Profile */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {/* Date Filter */}
        <div className="relative flex items-center">
          <Calendar
            className="w-3.5 h-3.5 text-slate-400 absolute left-2 sm:left-2.5 pointer-events-none"
            aria-hidden="true"
          />
          <select
            aria-label="Tarih filtresi"
            value={dateFilter}
            onChange={(e) => onDateFilterChange(e.target.value as DateFilterOption)}
            className="h-8 pl-7 sm:pl-8 pr-6 sm:pr-7 text-[11px] sm:text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100/80 focus:outline-none focus:ring-2 focus:ring-orange-500 appearance-none cursor-pointer max-w-[132px] sm:max-w-none"
          >
            {(Object.keys(DATE_LABELS) as DateFilterOption[]).map((key) => (
              <option key={key} value={key}>
                {DATE_LABELS[key]}
              </option>
            ))}
          </select>
          <ChevronDown
            className="w-3.5 h-3.5 text-slate-400 absolute right-1.5 sm:right-2 pointer-events-none"
            aria-hidden="true"
          />
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            aria-label={`Bildirimler (${unreadCount} okunmamış)`}
            aria-expanded={notifOpen}
            className="relative h-8 w-8 flex items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-orange-600 text-white text-[10px] font-mono font-semibold flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div
              role="dialog"
              aria-label="Bildirimler"
              className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-xl shadow-lg z-40 overflow-hidden"
            >
              <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-slate-100">
                <span className="text-xs font-semibold text-slate-900">Bildirimler</span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllRead}
                    className="text-[11px] font-medium text-orange-600 hover:text-orange-700"
                  >
                    Tümünü okundu yap
                  </button>
                )}
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                {notifications.length === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-500">
                    Yeni bildirim bulunmuyor.
                  </div>
                ) : (
                  notifications.map((item) => (
                    <div
                      key={item.id}
                      className={`px-3.5 py-2.5 flex items-start gap-2.5 ${
                        item.read ? 'bg-white' : 'bg-orange-50/40'
                      }`}
                    >
                      {item.severity === 'critical' || item.severity === 'warning' ? (
                        <AlertTriangle
                          className={`w-4 h-4 mt-0.5 shrink-0 ${
                            item.severity === 'critical' ? 'text-red-600' : 'text-amber-600'
                          }`}
                          aria-hidden="true"
                        />
                      ) : (
                        <Info className="w-4 h-4 mt-0.5 text-blue-600 shrink-0" aria-hidden="true" />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-medium text-slate-900">{item.title}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">{item.detail}</div>
                        <div className="text-[11px] text-slate-400 mt-1">{item.time}</div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile Menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            aria-label="Profil menüsü"
            aria-expanded={profileOpen}
            className="h-8 flex items-center gap-2 pl-1.5 pr-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition-colors"
          >
            <span className="w-5 h-5 rounded-full bg-slate-900 text-white text-[10px] font-semibold flex items-center justify-center">
              AB
            </span>
            <span className="hidden md:inline text-xs font-medium text-slate-700 whitespace-nowrap">
              Ahmet Berke
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
          </button>

          {profileOpen && (
            <div
              role="menu"
              aria-label="Hesap seçenekleri"
              className="absolute right-0 mt-2 w-52 bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 z-40"
            >
              <div className="px-3 py-2 border-b border-slate-100">
                <div className="text-xs font-semibold text-slate-900">Ahmet Berke</div>
                <div className="text-[11px] text-slate-500">Operasyon Yöneticisi</div>
              </div>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onNavigate('settings');
                  setProfileOpen(false);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-slate-700 hover:bg-slate-50"
              >
                <Settings className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                <span>Sistem Ayarları</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onNavigate('drivers');
                  setProfileOpen(false);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-slate-700 hover:bg-slate-50"
              >
                <User className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                <span>Saha Ekibi</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
