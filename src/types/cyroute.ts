/**
 * CyRoute Frontend Domain Types
 * Designed to mirror Fleetbase Console (packages/cyroute) entity structures
 * using local demo state when no backend API integration is active.
 */

export type NavSection =
  | 'overview'
  | 'map'
  | 'visits'
  | 'customers'
  | 'drivers'
  | 'vehicles'
  | 'reports'
  | 'settings';

export type DateFilterOption = 'today' | 'week' | 'month';

export type VisitStatus =
  | 'Planlandı'
  | 'Yolda'
  | 'Başladı'
  | 'Tamamlandı'
  | 'Gecikti'
  | 'Mazeretli'
  | 'Ertelendi'
  | 'İptal edildi';

export type DriverMapStatus = 'Aktif' | 'Bekliyor' | 'Çevrimdışı';

export type ShiftStatus = 'Vardiyada' | 'Molada' | 'Vardiya Dışı';

export type VehicleStatus = 'Aktif' | 'Bakımda' | 'Parkta';

export type VisitFrequency = 'Günlük' | 'Haftalık' | '2 Haftada Bir' | 'Aylık';

export interface Company {
  id: string;
  name: string;
  shortCode: string;
  regionLabel: string;
  taxId: string;
  depotAddress: string;
  phone: string;
}

export interface GeoPoint {
  /** Normalized map canvas X (0 - 1000) */
  x: number;
  /** Normalized map canvas Y (0 - 640) */
  y: number;
  /** Human-readable lat/lng for detail drawers */
  lat: number;
  lng: number;
}

export interface Vehicle {
  id: string;
  companyId: string;
  plate: string;
  model: string;
  type: 'Panelvan' | 'Soğutuculu' | 'Kamyonet' | 'Hafif Ticari';
  assignedDriverId: string | null;
  status: VehicleStatus;
  lastUsedAt: string;
  odometerKm: number;
  fuelLevelPct: number;
}

export interface Driver {
  id: string;
  companyId: string;
  name: string;
  initials: string;
  avatarColor: string;
  phone: string;
  email: string;
  vehicleId: string | null;
  shiftStatus: ShiftStatus;
  mapStatus: DriverMapStatus;
  lastLocationMinutesAgo: number;
  lastLocationLabel: string;
  location: GeoPoint;
  routeTrail: Array<{ x: number; y: number }>;
  headingDeg: number;
  speedKmh: number;
  currentDestination: string;
  todayPlannedCount: number;
  todayCompletedCount: number;
  onTimeRatePct: number;
  avgVisitMinutes: number;
  shiftHistory: Array<{
    date: string;
    start: string;
    end: string;
    totalKm: number;
    completedVisits: number;
  }>;
  locationHistory: Array<{
    time: string;
    area: string;
    speedKmh: number;
  }>;
  deliveryLogs: Array<{
    id: string;
    customerName: string;
    time: string;
    packages: number;
    signedBy: string;
    status: 'Teslim Edildi' | 'Kısmi Teslimat';
  }>;
}

export interface Customer {
  id: string;
  companyId: string;
  name: string;
  region: string;
  district: string;
  address: string;
  contactName: string;
  phone: string;
  email: string;
  frequency: VisitFrequency;
  lastVisitDate: string;
  nextVisitDate: string;
  status: 'Aktif' | 'Pasif';
  location: GeoPoint;
  rules: {
    timeWindowStart: string;
    timeWindowEnd: string;
    preferredDriverId: string | null;
    requireSignature: boolean;
    requirePhoto: boolean;
    notes: string;
  };
  deliveryHistory: Array<{
    id: string;
    date: string;
    driverName: string;
    packages: number;
    status: 'Teslim Edildi' | 'Gecikmeli' | 'İade';
  }>;
}

export interface VisitPlan {
  id: string;
  companyId: string;
  customerId: string;
  driverId: string;
  date: string; // YYYY-MM-DD
  dayIndex: number; // 0 = Pazartesi ... 4 = Cuma
  plannedTime: string; // HH:MM
  actualTime?: string;
  delayMinutes: number;
  status: VisitStatus;
  priority: 'Normal' | 'Öncelikli';
  notes?: string;
  packageCount: number;
}

export interface ActivityEvent {
  id: string;
  companyId: string;
  time: string;
  title: string;
  subtitle: string;
  type: 'completed' | 'delayed' | 'started' | 'alert';
}

export interface NotificationItem {
  id: string;
  companyId: string;
  title: string;
  detail: string;
  time: string;
  severity: 'critical' | 'warning' | 'info';
  read: boolean;
}

export interface CompanySettings {
  workStart: string;
  workEnd: string;
  breakMinutes: number;
  delayThresholdMinutes: number;
  requirePhotoOnDelivery: boolean;
  requireSignatureOnDelivery: boolean;
  autoExcuseAfterMinutes: number;
  notifyOnDelay: boolean;
  notifyOnOfflineGps: boolean;
  dailySummaryEmail: boolean;
  gpsPingSeconds: number;
  staleThresholdMinutes: number;
  defaultZoom: number;
}
