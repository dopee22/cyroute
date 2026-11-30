import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildVisitsCsv,
  computeDashboardMetrics,
  filterCustomers,
  filterDrivers,
  filterVisits,
  formatFreshness,
  getVisitStatusMeta,
  moveVisitToDay,
  validateVisitForm,
} from './cyrouteLogic';
import type { Customer, Driver, VisitPlan } from '../types/cyroute';

const sampleCustomers: Customer[] = [
  {
    id: 'c1',
    companyId: 'co1',
    name: 'Kuzey Perakende Market',
    region: 'Avrupa Yakası',
    district: 'Şişli',
    address: 'Halaskargazi Cad. No: 48',
    contactName: 'Selin Aksoy',
    phone: '0212 555 0101',
    email: 'selin@kuzey.com',
    frequency: 'Günlük',
    lastVisitDate: '2026-11-24',
    nextVisitDate: '2026-11-25',
    status: 'Aktif',
    location: { x: 420, y: 260, lat: 41.06, lng: 28.98 },
    rules: {
      timeWindowStart: '08:30',
      timeWindowEnd: '12:00',
      preferredDriverId: 'd1',
      requireSignature: true,
      requirePhoto: false,
      notes: '',
    },
    deliveryHistory: [],
  },
  {
    id: 'c2',
    companyId: 'co1',
    name: 'Boğaz Lojistik Depo',
    region: 'Anadolu Yakası',
    district: 'Ümraniye',
    address: 'Dudullu OSB 3. Cadde',
    contactName: 'Burak Kaya',
    phone: '0216 555 0202',
    email: 'burak@bogaz.com',
    frequency: 'Haftalık',
    lastVisitDate: '2026-11-18',
    nextVisitDate: '2026-11-25',
    status: 'Aktif',
    location: { x: 680, y: 310, lat: 41.01, lng: 29.15 },
    rules: {
      timeWindowStart: '10:00',
      timeWindowEnd: '16:00',
      preferredDriverId: null,
      requireSignature: true,
      requirePhoto: true,
      notes: '',
    },
    deliveryHistory: [],
  },
];

const sampleDrivers: Driver[] = [
  {
    id: 'd1',
    companyId: 'co1',
    name: 'Emre Yılmaz',
    initials: 'EY',
    avatarColor: '#0F172A',
    phone: '0532 411 2233',
    email: 'emre@cyroute.demo',
    vehicleId: 'v1',
    shiftStatus: 'Vardiyada',
    mapStatus: 'Aktif',
    lastLocationMinutesAgo: 1,
    lastLocationLabel: 'Şişli Merkez',
    location: { x: 430, y: 270, lat: 41.06, lng: 28.98 },
    routeTrail: [],
    headingDeg: 45,
    speedKmh: 38,
    currentDestination: 'Kuzey Perakende Market',
    todayPlannedCount: 6,
    todayCompletedCount: 4,
    onTimeRatePct: 92,
    avgVisitMinutes: 22,
    shiftHistory: [],
    locationHistory: [],
    deliveryLogs: [],
  },
  {
    id: 'd2',
    companyId: 'co1',
    name: 'Serkan Demir',
    initials: 'SD',
    avatarColor: '#EA580C',
    phone: '0533 889 4411',
    email: 'serkan@cyroute.demo',
    vehicleId: 'v2',
    shiftStatus: 'Vardiya Dışı',
    mapStatus: 'Çevrimdışı',
    lastLocationMinutesAgo: 45,
    lastLocationLabel: 'Ümraniye',
    location: { x: 670, y: 300, lat: 41.01, lng: 29.15 },
    routeTrail: [],
    headingDeg: 0,
    speedKmh: 0,
    currentDestination: 'Vardiya Bekleniyor',
    todayPlannedCount: 3,
    todayCompletedCount: 0,
    onTimeRatePct: 85,
    avgVisitMinutes: 28,
    shiftHistory: [],
    locationHistory: [],
    deliveryLogs: [],
  },
];

const sampleVisits: VisitPlan[] = [
  {
    id: 'z1',
    companyId: 'co1',
    customerId: 'c1',
    driverId: 'd1',
    date: '2026-11-25',
    dayIndex: 1,
    plannedTime: '09:30',
    actualTime: '09:28',
    delayMinutes: 0,
    status: 'Tamamlandı',
    priority: 'Normal',
    packageCount: 12,
  },
  {
    id: 'z2',
    companyId: 'co1',
    customerId: 'c2',
    driverId: 'd1',
    date: '2026-11-25',
    dayIndex: 1,
    plannedTime: '11:00',
    delayMinutes: 24,
    status: 'Gecikti',
    priority: 'Öncelikli',
    packageCount: 8,
  },
  {
    id: 'z3',
    companyId: 'co1',
    customerId: 'c2',
    driverId: 'd2',
    date: '2026-11-25',
    dayIndex: 1,
    plannedTime: '14:00',
    delayMinutes: 0,
    status: 'İptal edildi',
    priority: 'Normal',
    packageCount: 4,
  },
];

test('computeDashboardMetrics excludes cancelled visits and calculates completion rate', () => {
  const metrics = computeDashboardMetrics(sampleVisits, sampleDrivers, '2026-11-25');
  assert.equal(metrics.todayTotal, 2);
  assert.equal(metrics.completedCount, 1);
  assert.equal(metrics.completionRatePct, 50);
  assert.equal(metrics.delayedCount, 1);
  assert.equal(metrics.activeDriverCount, 1);
  assert.equal(metrics.totalDriverCount, 2);
});

test('filterVisits handles status, search, and delayed filtering', () => {
  const customersById = Object.fromEntries(sampleCustomers.map((c) => [c.id, c]));
  const driversById = Object.fromEntries(sampleDrivers.map((d) => [d.id, d]));

  const delayedOnly = filterVisits(
    sampleVisits,
    { search: '', customerId: 'Tümü', driverId: 'Tümü', status: 'Tümü', onlyDelayed: true },
    customersById,
    driversById
  );
  assert.equal(delayedOnly.length, 1);
  assert.equal(delayedOnly[0].id, 'z2');

  const searchTurkish = filterVisits(
    sampleVisits,
    { search: 'boğaz', customerId: 'Tümü', driverId: 'Tümü', status: 'Tümü', onlyDelayed: false },
    customersById,
    driversById
  );
  assert.equal(searchTurkish.length, 2);
});

test('filterDrivers and filterCustomers filter accurately', () => {
  const activeDrivers = filterDrivers(sampleDrivers, '34 AB', 'Aktif', { v1: '34 AB 102', v2: '34 CD 404' });
  assert.equal(activeDrivers.length, 1);
  assert.equal(activeDrivers[0].id, 'd1');

  const anadoluCustomers = filterCustomers(sampleCustomers, '', 'Anadolu Yakası');
  assert.equal(anadoluCustomers.length, 1);
  assert.equal(anadoluCustomers[0].id, 'c2');
});

test('formatFreshness marks locations >= 10 minutes as stale', () => {
  assert.deepEqual(formatFreshness(1), { label: 'Az önce', isStale: false });
  assert.deepEqual(formatFreshness(6), { label: '6 dk önce', isStale: false });
  assert.deepEqual(formatFreshness(14), { label: '14 dk önce', isStale: true });
  assert.deepEqual(formatFreshness(125), { label: '2 sa önce', isStale: true });
});

test('validateVisitForm rejects missing required fields and accepts valid input', () => {
  const invalid = validateVisitForm({
    customerId: '',
    driverId: 'd1',
    date: '2026-11-25',
    plannedTime: '9:3',
    packageCount: 0,
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.customerId);
  assert.ok(invalid.errors.plannedTime);
  assert.ok(invalid.errors.packageCount);

  const valid = validateVisitForm({
    customerId: 'c1',
    driverId: 'd1',
    date: '2026-11-25',
    plannedTime: '14:30',
    packageCount: 5,
  });
  assert.equal(valid.valid, true);
});

test('getVisitStatusMeta returns distinct label for every status and buildVisitsCsv escapes commas', () => {
  assert.equal(getVisitStatusMeta('Ertelendi').label, 'Ertelendi');
  const customersById = {
    c1: { ...sampleCustomers[0], name: 'Kuzey, Market' },
    c2: sampleCustomers[1],
  };
  const driversById = Object.fromEntries(sampleDrivers.map((d) => [d.id, d]));
  const csv = buildVisitsCsv([sampleVisits[0]], customersById, driversById);
  assert.ok(csv.includes('"Kuzey, Market"'));
  assert.ok(csv.includes('Tamamlandı'));
});

test('moveVisitToDay updates target visit dayIndex and date', () => {
  const updated = moveVisitToDay(sampleVisits, 'z2', 3, '2026-11-26');
  const moved = updated.find((v) => v.id === 'z2');
  const untouched = updated.find((v) => v.id === 'z1');
  assert.equal(moved?.dayIndex, 3);
  assert.equal(moved?.date, '2026-11-26');
  assert.equal(untouched?.date, '2026-11-25');
});

