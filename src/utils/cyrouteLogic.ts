import type {
  Customer,
  Driver,
  DriverMapStatus,
  VisitPlan,
  VisitStatus,
} from '../types/cyroute';

export interface DashboardMetrics {
  todayTotal: number;
  completedCount: number;
  completionRatePct: number;
  delayedCount: number;
  activeDriverCount: number;
  totalDriverCount: number;
}

export interface VisitFilterCriteria {
  search: string;
  customerId: string;
  driverId: string;
  status: VisitStatus | 'Tümü';
  onlyDelayed: boolean;
}

export interface VisitFormInput {
  customerId: string;
  driverId: string;
  date: string;
  plannedTime: string;
  packageCount: number;
}

export interface VisitValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof VisitFormInput, string>>;
}

export interface StatusMeta {
  label: string;
  tone: 'green' | 'red' | 'blue' | 'amber' | 'slate';
  badgeClasses: string;
  dotColor: string;
}

const STATUS_META_MAP: Record<VisitStatus, StatusMeta> = {
  Planlandı: {
    label: 'Planlandı',
    tone: 'slate',
    badgeClasses: 'bg-slate-100 text-slate-700 border-slate-200',
    dotColor: '#64748B',
  },
  Yolda: {
    label: 'Yolda',
    tone: 'blue',
    badgeClasses: 'bg-blue-50 text-blue-700 border-blue-200',
    dotColor: '#2563EB',
  },
  Başladı: {
    label: 'Başladı',
    tone: 'blue',
    badgeClasses: 'bg-sky-50 text-sky-700 border-sky-200',
    dotColor: '#0284C7',
  },
  Tamamlandı: {
    label: 'Tamamlandı',
    tone: 'green',
    badgeClasses: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotColor: '#16A34A',
  },
  Gecikti: {
    label: 'Gecikti',
    tone: 'red',
    badgeClasses: 'bg-red-50 text-red-700 border-red-200',
    dotColor: '#DC2626',
  },
  Mazeretli: {
    label: 'Mazeretli',
    tone: 'amber',
    badgeClasses: 'bg-amber-50 text-amber-800 border-amber-200',
    dotColor: '#D97706',
  },
  Ertelendi: {
    label: 'Ertelendi',
    tone: 'amber',
    badgeClasses: 'bg-orange-50 text-orange-800 border-orange-200',
    dotColor: '#EA580C',
  },
  'İptal edildi': {
    label: 'İptal edildi',
    tone: 'slate',
    badgeClasses: 'bg-zinc-100 text-zinc-600 border-zinc-200',
    dotColor: '#71717A',
  },
};

export function getVisitStatusMeta(status: VisitStatus): StatusMeta {
  return STATUS_META_MAP[status];
}

export function computeDashboardMetrics(
  visits: VisitPlan[],
  drivers: Driver[],
  todayDate: string
): DashboardMetrics {
  const todayVisits = visits.filter((v) => v.date === todayDate && v.status !== 'İptal edildi');
  const todayTotal = todayVisits.length;
  const completedCount = todayVisits.filter((v) => v.status === 'Tamamlandı').length;
  const delayedCount = todayVisits.filter((v) => v.status === 'Gecikti' || v.delayMinutes > 0).length;
  const completionRatePct = todayTotal === 0 ? 0 : Math.round((completedCount / todayTotal) * 100);
  const activeDriverCount = drivers.filter((d) => d.mapStatus === 'Aktif').length;

  return {
    todayTotal,
    completedCount,
    completionRatePct,
    delayedCount,
    activeDriverCount,
    totalDriverCount: drivers.length,
  };
}

export function filterVisits(
  visits: VisitPlan[],
  criteria: VisitFilterCriteria,
  customersById: Record<string, Customer>,
  driversById: Record<string, Driver>
): VisitPlan[] {
  const q = criteria.search.trim().toLocaleLowerCase('tr-TR');

  return visits.filter((visit) => {
    if (criteria.customerId !== 'Tümü' && visit.customerId !== criteria.customerId) {
      return false;
    }
    if (criteria.driverId !== 'Tümü' && visit.driverId !== criteria.driverId) {
      return false;
    }
    if (criteria.status !== 'Tümü' && visit.status !== criteria.status) {
      return false;
    }
    if (criteria.onlyDelayed && visit.status !== 'Gecikti' && visit.delayMinutes <= 0) {
      return false;
    }
    if (q.length > 0) {
      const customer = customersById[visit.customerId];
      const driver = driversById[visit.driverId];
      const haystack = [
        customer?.name ?? '',
        customer?.district ?? '',
        customer?.region ?? '',
        driver?.name ?? '',
        visit.plannedTime,
        visit.status,
      ]
        .join(' ')
        .toLocaleLowerCase('tr-TR');
      if (!haystack.includes(q)) {
        return false;
      }
    }
    return true;
  });
}

export function filterDrivers(
  drivers: Driver[],
  search: string,
  statusFilter: DriverMapStatus | 'Tümü',
  platesByVehicleId: Record<string, string>
): Driver[] {
  const q = search.trim().toLocaleLowerCase('tr-TR');

  return drivers.filter((driver) => {
    if (statusFilter !== 'Tümü' && driver.mapStatus !== statusFilter) {
      return false;
    }
    if (q.length > 0) {
      const plate = driver.vehicleId ? platesByVehicleId[driver.vehicleId] ?? '' : '';
      const haystack = `${driver.name} ${driver.phone} ${plate} ${driver.currentDestination}`.toLocaleLowerCase('tr-TR');
      if (!haystack.includes(q)) {
        return false;
      }
    }
    return true;
  });
}

export function filterCustomers(
  customers: Customer[],
  search: string,
  regionFilter: string
): Customer[] {
  const q = search.trim().toLocaleLowerCase('tr-TR');

  return customers.filter((customer) => {
    if (regionFilter !== 'Tümü' && customer.region !== regionFilter) {
      return false;
    }
    if (q.length > 0) {
      const haystack = `${customer.name} ${customer.district} ${customer.region} ${customer.contactName}`.toLocaleLowerCase('tr-TR');
      if (!haystack.includes(q)) {
        return false;
      }
    }
    return true;
  });
}

export function formatFreshness(minutesAgo: number): {
  label: string;
  isStale: boolean;
} {
  if (minutesAgo <= 1) {
    return { label: 'Az önce', isStale: false };
  }
  if (minutesAgo < 10) {
    return { label: `${minutesAgo} dk önce`, isStale: false };
  }
  if (minutesAgo < 60) {
    return { label: `${minutesAgo} dk önce`, isStale: true };
  }
  const hours = Math.floor(minutesAgo / 60);
  return { label: `${hours} sa önce`, isStale: true };
}

export function validateVisitForm(input: VisitFormInput): VisitValidationResult {
  const errors: Partial<Record<keyof VisitFormInput, string>> = {};

  if (!input.customerId) {
    errors.customerId = 'Müşteri seçimi zorunludur.';
  }
  if (!input.driverId) {
    errors.driverId = 'Şoför seçimi zorunludur.';
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date)) {
    errors.date = 'Geçerli bir tarih giriniz.';
  }
  if (!/^\d{2}:\d{2}$/.test(input.plannedTime)) {
    errors.plannedTime = 'Saat SS:DD formatında olmalıdır.';
  }
  if (!Number.isFinite(input.packageCount) || input.packageCount < 1) {
    errors.packageCount = 'Koli adedi en az 1 olmalıdır.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function buildVisitsCsv(
  visits: VisitPlan[],
  customersById: Record<string, Customer>,
  driversById: Record<string, Driver>
): string {
  const header = ['Ziyaret ID', 'Tarih', 'Saat', 'Müşteri', 'Bölge', 'Şoför', 'Durum', 'Gecikme (dk)', 'Koli'];
  const escapeCell = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = visits.map((v) => {
    const customer = customersById[v.customerId];
    const driver = driversById[v.driverId];
    return [
      v.id,
      v.date,
      v.plannedTime,
      customer?.name ?? '-',
      customer?.region ?? '-',
      driver?.name ?? '-',
      v.status,
      v.delayMinutes,
      v.packageCount,
    ]
      .map(escapeCell)
      .join(',');
  });

  return [header.join(','), ...rows].join('\n');
}

export function moveVisitToDay(
  visits: VisitPlan[],
  visitId: string,
  targetDayIndex: number,
  targetDate: string
): VisitPlan[] {
  return visits.map((visit) =>
    visit.id === visitId
      ? {
          ...visit,
          dayIndex: targetDayIndex,
          date: targetDate,
        }
      : visit
  );
}

