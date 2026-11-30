import {
  AlertTriangle,
  Ban,
  CalendarClock,
  CheckCircle2,
  Clock,
  Navigation,
  PauseCircle,
  PlayCircle,
  WifiOff,
  Wrench,
} from 'lucide-react';
import type {
  DriverMapStatus,
  ShiftStatus,
  VehicleStatus,
  VisitStatus,
} from '../types/cyroute';
import { getVisitStatusMeta } from '../utils/cyrouteLogic';

interface VisitStatusBadgeProps {
  status: VisitStatus;
}

export function VisitStatusBadge({ status }: VisitStatusBadgeProps) {
  const meta = getVisitStatusMeta(status);

  const icon = (() => {
    switch (status) {
      case 'Tamamlandı':
        return <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
      case 'Gecikti':
        return <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
      case 'Yolda':
        return <Navigation className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
      case 'Başladı':
        return <PlayCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
      case 'Mazeretli':
      case 'Ertelendi':
        return <CalendarClock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
      case 'İptal edildi':
        return <Ban className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
      case 'Planlandı':
      default:
        return <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    }
  })();

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-medium rounded-md border whitespace-nowrap ${meta.badgeClasses}`}
    >
      {icon}
      <span>{meta.label}</span>
    </span>
  );
}

export function DriverMapStatusBadge({ status }: { status: DriverMapStatus }) {
  if (status === 'Aktif') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-medium rounded-md border bg-emerald-50 text-emerald-700 border-emerald-200 whitespace-nowrap">
        <Navigation className="w-3 h-3 shrink-0" aria-hidden="true" />
        <span>Aktif</span>
      </span>
    );
  }
  if (status === 'Bekliyor') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-medium rounded-md border bg-amber-50 text-amber-800 border-amber-200 whitespace-nowrap">
        <PauseCircle className="w-3 h-3 shrink-0" aria-hidden="true" />
        <span>Bekliyor</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-medium rounded-md border bg-slate-100 text-slate-600 border-slate-200 whitespace-nowrap">
      <WifiOff className="w-3 h-3 shrink-0" aria-hidden="true" />
      <span>Çevrimdışı</span>
    </span>
  );
}

export function ShiftStatusBadge({ status }: { status: ShiftStatus }) {
  if (status === 'Vardiyada') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-medium rounded-md border bg-emerald-50 text-emerald-700 border-emerald-200 whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Vardiyada</span>
      </span>
    );
  }
  if (status === 'Molada') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-medium rounded-md border bg-amber-50 text-amber-800 border-amber-200 whitespace-nowrap">
        <PauseCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Molada</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-medium rounded-md border bg-slate-100 text-slate-600 border-slate-200 whitespace-nowrap">
      <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>Vardiya Dışı</span>
    </span>
  );
}

export function VehicleStatusBadge({ status }: { status: VehicleStatus }) {
  if (status === 'Aktif') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-medium rounded-md border bg-emerald-50 text-emerald-700 border-emerald-200 whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Aktif</span>
      </span>
    );
  }
  if (status === 'Bakımda') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-medium rounded-md border bg-red-50 text-red-700 border-red-200 whitespace-nowrap">
        <Wrench className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Bakımda</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-medium rounded-md border bg-slate-100 text-slate-600 border-slate-200 whitespace-nowrap">
      <PauseCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>Parkta</span>
    </span>
  );
}
