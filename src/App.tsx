import { useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_SETTINGS,
  DEMO_ACTIVITIES,
  DEMO_COMPANIES,
  DEMO_CUSTOMERS,
  DEMO_DRIVERS,
  DEMO_NOTIFICATIONS,
  DEMO_VEHICLES,
  DEMO_VISITS,
  TODAY_DATE,
} from './data/mockCyrouteData';
import type {
  Company,
  CompanySettings,
  Customer,
  DateFilterOption,
  Driver,
  NavSection,
  NotificationItem,
  Vehicle,
  VehicleStatus,
  VisitPlan,
  VisitStatus,
} from './types/cyroute';
import { moveVisitToDay, type VisitFormInput } from './utils/cyrouteLogic';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { Toast, type ToastMessage } from './components/Toast';
import { DashboardView } from './views/DashboardView';
import { LiveMapView } from './views/LiveMapView';
import { VisitPlansView } from './views/VisitPlansView';
import { CustomersView } from './views/CustomersView';
import { DriversView } from './views/DriversView';
import { VehiclesView } from './views/VehiclesView';
import { ReportsView } from './views/ReportsView';
import { SettingsView } from './views/SettingsView';

const SECTION_TITLES: Record<NavSection, string> = {
  overview: 'Genel Bakış',
  map: 'Canlı Harita',
  visits: 'Ziyaret Planları',
  customers: 'Müşteriler',
  drivers: 'Şoförler',
  vehicles: 'Araçlar',
  reports: 'Raporlar',
  settings: 'Ayarlar',
};

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dateFilter, setDateFilter] = useState<DateFilterOption>('today');

  const [companies, setCompanies] = useState<Company[]>(DEMO_COMPANIES);
  const [activeCompanyId, setActiveCompanyId] = useState<string>(DEMO_COMPANIES[0].id);

  const [vehicles, setVehicles] = useState<Vehicle[]>(DEMO_VEHICLES);
  const [drivers, setDrivers] = useState<Driver[]>(DEMO_DRIVERS);
  const [customers, setCustomers] = useState<Customer[]>(DEMO_CUSTOMERS);
  const [visits, setVisits] = useState<VisitPlan[]>(DEMO_VISITS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(DEMO_NOTIFICATIONS);
  const [settings, setSettings] = useState<CompanySettings>(DEFAULT_SETTINGS);

  const [selectedMapDriverId, setSelectedMapDriverId] = useState<string | null>(null);
  const [inspectedDriverId, setInspectedDriverId] = useState<string | null>(null);
  const [simulationRunning, setSimulationRunning] = useState(false);
  const [openCreateVisitSignal, setOpenCreateVisitSignal] = useState(0);
  const [isLoadingList, setIsLoadingList] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = (text: string, type: 'success' | 'info' = 'success') => {
    setToast({ id: String(Date.now()), text, type });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  // Optional live GPS simulation tick when toggled ON in Canlı Harita
  useEffect(() => {
    if (!simulationRunning) return;
    const interval = setInterval(() => {
      setDrivers((prev) =>
        prev.map((d) => {
          if (d.mapStatus !== 'Aktif') return d;
          const dx = Math.cos((d.headingDeg * Math.PI) / 180) * 3.5;
          const dy = Math.sin((d.headingDeg * Math.PI) / 180) * 2.5;
          const nextX = Math.max(60, Math.min(940, d.location.x + dx));
          const nextY = Math.max(60, Math.min(580, d.location.y + dy));
          return {
            ...d,
            lastLocationMinutesAgo: 0,
            location: { ...d.location, x: nextX, y: nextY },
          };
        })
      );
    }, 2200);
    return () => clearInterval(interval);
  }, [simulationRunning]);

  const activeCompany =
    companies.find((c) => c.id === activeCompanyId) ?? companies[0];

  const companyVehicles = useMemo(
    () => vehicles.filter((v) => v.companyId === activeCompany.id),
    [vehicles, activeCompany.id]
  );
  const companyDrivers = useMemo(
    () => drivers.filter((d) => d.companyId === activeCompany.id),
    [drivers, activeCompany.id]
  );
  const companyCustomers = useMemo(
    () => customers.filter((c) => c.companyId === activeCompany.id),
    [customers, activeCompany.id]
  );
  const companyVisits = useMemo(
    () => visits.filter((v) => v.companyId === activeCompany.id),
    [visits, activeCompany.id]
  );
  const companyActivities = useMemo(
    () => DEMO_ACTIVITIES.filter((a) => a.companyId === activeCompany.id),
    [activeCompany.id]
  );
  const companyNotifications = useMemo(
    () => notifications.filter((n) => n.companyId === activeCompany.id),
    [notifications, activeCompany.id]
  );

  const vehiclesById = useMemo(
    () => Object.fromEntries(vehicles.map((v) => [v.id, v])),
    [vehicles]
  );
  const driversById = useMemo(
    () => Object.fromEntries(drivers.map((d) => [d.id, d])),
    [drivers]
  );
  const customersById = useMemo(
    () => Object.fromEntries(customers.map((c) => [c.id, c])),
    [customers]
  );

  const delayedCount = companyVisits.filter(
    (v) => v.date === TODAY_DATE && (v.status === 'Gecikti' || v.delayMinutes > 0)
  ).length;

  const handleSelectCompany = (companyId: string) => {
    setActiveCompanyId(companyId);
    setSelectedMapDriverId(null);
    setInspectedDriverId(null);
    setIsLoadingList(true);
    setTimeout(() => setIsLoadingList(false), 220);
    const next = companies.find((c) => c.id === companyId);
    if (next) {
      showToast(`${next.name} çalışma alanına geçildi.`, 'info');
    }
  };

  const handleInspectDriver = (driverId: string) => {
    setInspectedDriverId(driverId);
    setActiveSection('drivers');
  };

  const handleCreateVisit = (
    input: VisitFormInput & { priority: 'Normal' | 'Öncelikli'; notes: string }
  ) => {
    const newId = `ZP-${1060 + visits.length}`;
    const newVisit: VisitPlan = {
      id: newId,
      companyId: activeCompany.id,
      customerId: input.customerId,
      driverId: input.driverId,
      date: input.date,
      dayIndex: 2,
      plannedTime: input.plannedTime,
      delayMinutes: 0,
      status: 'Planlandı',
      priority: input.priority,
      notes: input.notes || undefined,
      packageCount: input.packageCount,
    };
    setVisits((prev) => [newVisit, ...prev]);
    showToast(`${newId} ziyaret planı oluşturuldu.`);
  };

  const handleUpdateVisitStatus = (visitId: string, status: VisitStatus) => {
    setVisits((prev) =>
      prev.map((v) =>
        v.id === visitId
          ? {
              ...v,
              status,
              delayMinutes: status === 'Gecikti' && v.delayMinutes === 0 ? 15 : v.delayMinutes,
            }
          : v
      )
    );
    showToast(`Ziyaret durumu "${status}" olarak güncellendi.`);
  };

  const handleMoveVisitDay = (
    visitId: string,
    dayIndex: number,
    date: string,
    dayLabel: string
  ) => {
    setVisits((prev) => moveVisitToDay(prev, visitId, dayIndex, date));
    showToast(`${visitId} ${dayLabel} gününe taşındı.`);
  };

  const handleDeleteVisit = (visitId: string) => {
    setVisits((prev) => prev.filter((v) => v.id !== visitId));
    showToast('Ziyaret planı silindi.');
  };

  const handleCreateCustomer = (data: {
    name: string;
    region: string;
    district: string;
    address: string;
    contactName: string;
    phone: string;
    frequency: Customer['frequency'];
  }) => {
    const newCustomer: Customer = {
      id: `cust-${Date.now()}`,
      companyId: activeCompany.id,
      name: data.name,
      region: data.region,
      district: data.district,
      address: data.address,
      contactName: data.contactName,
      phone: data.phone,
      email: 'iletisim@musteri.demo',
      frequency: data.frequency,
      lastVisitDate: '-',
      nextVisitDate: TODAY_DATE,
      status: 'Aktif',
      location: { x: 480, y: 290, lat: 41.04, lng: 29.01 },
      rules: {
        timeWindowStart: '09:00',
        timeWindowEnd: '17:00',
        preferredDriverId: null,
        requireSignature: true,
        requirePhoto: false,
        notes: '',
      },
      deliveryHistory: [],
    };
    setCustomers((prev) => [newCustomer, ...prev]);
    showToast(`${data.name} müşteri listesine eklendi.`);
  };

  const handleUpdateCustomerRules = (
    customerId: string,
    rules: Customer['rules']
  ) => {
    setCustomers((prev) =>
      prev.map((c) => (c.id === customerId ? { ...c, rules } : c))
    );
    showToast('Müşteri ziyaret kuralları güncellendi.');
  };

  const handleCreateDriver = (data: {
    name: string;
    phone: string;
    vehicleId: string | null;
  }) => {
    const parts = data.name.trim().split(/\s+/);
    const initials =
      parts.length >= 2
        ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
        : data.name.slice(0, 2).toUpperCase();

    const newDriver: Driver = {
      id: `drv-${Date.now()}`,
      companyId: activeCompany.id,
      name: data.name,
      initials,
      avatarColor: '#0F172A',
      phone: data.phone,
      email: 'sofor@cyroute.demo',
      vehicleId: data.vehicleId,
      shiftStatus: 'Vardiya Dışı',
      mapStatus: 'Bekliyor',
      lastLocationMinutesAgo: 2,
      lastLocationLabel: 'Merkez Depo',
      location: { x: 240, y: 220, lat: 41.07, lng: 28.81 },
      routeTrail: [],
      headingDeg: 0,
      speedKmh: 0,
      currentDestination: 'Vardiya Bekleniyor',
      todayPlannedCount: 0,
      todayCompletedCount: 0,
      onTimeRatePct: 100,
      avgVisitMinutes: 20,
      shiftHistory: [],
      locationHistory: [],
      deliveryLogs: [],
    };
    setDrivers((prev) => [newDriver, ...prev]);
    if (data.vehicleId) {
      setVehicles((prev) =>
        prev.map((v) =>
          v.id === data.vehicleId ? { ...v, assignedDriverId: newDriver.id } : v
        )
      );
    }
    showToast(`${data.name} şoför listesine eklendi.`);
  };

  const handleCreateVehicle = (data: {
    plate: string;
    model: string;
    type: Vehicle['type'];
  }) => {
    const newVehicle: Vehicle = {
      id: `veh-${Date.now()}`,
      companyId: activeCompany.id,
      plate: data.plate,
      model: data.model,
      type: data.type,
      assignedDriverId: null,
      status: 'Parkta',
      lastUsedAt: 'Yeni kayıt',
      odometerKm: 0,
      fuelLevelPct: 100,
    };
    setVehicles((prev) => [newVehicle, ...prev]);
    showToast(`${data.plate} plakalı araç eklendi.`);
  };

  const handleChangeVehicleStatus = (vehicleId: string, status: VehicleStatus) => {
    setVehicles((prev) =>
      prev.map((v) => (v.id === vehicleId ? { ...v, status } : v))
    );
    showToast(`Araç durumu "${status}" olarak güncellendi.`);
  };

  return (
    <div className="min-h-screen flex bg-[#F7F8FA] text-[#0F172A]">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        companies={companies}
        activeCompany={activeCompany}
        onSelectCompany={handleSelectCompany}
        delayedCount={delayedCount}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          title={SECTION_TITLES[activeSection]}
          dateFilter={dateFilter}
          onDateFilterChange={setDateFilter}
          notifications={companyNotifications}
          onMarkAllRead={() =>
            setNotifications((prev) =>
              prev.map((n) => (n.companyId === activeCompany.id ? { ...n, read: true } : n))
            )
          }
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onNavigate={setActiveSection}
          companyName={activeCompany.name}
        />

        <main className="flex-1 p-4 lg:p-6 max-w-[1440px] w-full mx-auto">
          {activeSection === 'overview' && (
            <DashboardView
              companyId={activeCompany.id}
              todayDate={TODAY_DATE}
              visits={companyVisits}
              drivers={companyDrivers}
              customers={companyCustomers}
              vehiclesById={vehiclesById}
              customersById={customersById}
              driversById={driversById}
              activities={companyActivities}
              selectedMapDriverId={selectedMapDriverId}
              onSelectMapDriver={setSelectedMapDriverId}
              onNavigate={setActiveSection}
              onInspectDriver={handleInspectDriver}
              onOpenNewVisit={() => {
                setActiveSection('visits');
                setOpenCreateVisitSignal((n) => n + 1);
              }}
            />
          )}

          {activeSection === 'map' && (
            <LiveMapView
              companyId={activeCompany.id}
              todayDate={TODAY_DATE}
              drivers={companyDrivers}
              customers={companyCustomers}
              visits={companyVisits}
              customersById={customersById}
              vehiclesById={vehiclesById}
              selectedDriverId={selectedMapDriverId}
              onSelectDriver={setSelectedMapDriverId}
              onInspectDriver={handleInspectDriver}
              simulationRunning={simulationRunning}
              onToggleSimulation={() => setSimulationRunning((s) => !s)}
            />
          )}

          {activeSection === 'visits' && (
            <VisitPlansView
              todayDate={TODAY_DATE}
              visits={companyVisits}
              customers={companyCustomers}
              drivers={companyDrivers}
              customersById={customersById}
              driversById={driversById}
              vehiclesById={vehiclesById}
              isLoading={isLoadingList}
              onCreateVisit={handleCreateVisit}
              onUpdateVisitStatus={handleUpdateVisitStatus}
              onMoveVisitDay={handleMoveVisitDay}
              onDeleteVisit={handleDeleteVisit}
              openCreateModalSignal={openCreateVisitSignal}
            />
          )}

          {activeSection === 'customers' && (
            <CustomersView
              companyId={activeCompany.id}
              customers={companyCustomers}
              drivers={companyDrivers}
              vehiclesById={vehiclesById}
              driversById={driversById}
              visits={companyVisits}
              isLoading={isLoadingList}
              onCreateCustomer={handleCreateCustomer}
              onUpdateCustomerRules={handleUpdateCustomerRules}
              onQuickPlanVisit={() => {
                setActiveSection('visits');
                setOpenCreateVisitSignal((n) => n + 1);
              }}
            />
          )}

          {activeSection === 'drivers' && (
            <DriversView
              drivers={companyDrivers}
              vehicles={companyVehicles}
              vehiclesById={vehiclesById}
              visits={companyVisits}
              customersById={customersById}
              selectedDriverId={inspectedDriverId}
              isLoading={isLoadingList}
              onSelectDriver={setInspectedDriverId}
              onShowOnMap={(driverId) => {
                setSelectedMapDriverId(driverId);
                setActiveSection('map');
              }}
              onCreateDriver={handleCreateDriver}
            />
          )}

          {activeSection === 'vehicles' && (
            <VehiclesView
              vehicles={companyVehicles}
              driversById={driversById}
              isLoading={isLoadingList}
              onCreateVehicle={handleCreateVehicle}
              onChangeVehicleStatus={handleChangeVehicleStatus}
            />
          )}

          {activeSection === 'reports' && (
            <ReportsView
              companyName={activeCompany.name}
              visits={companyVisits}
              drivers={companyDrivers}
              customers={companyCustomers}
              customersById={customersById}
              driversById={driversById}
              onExportToast={(msg) => showToast(msg)}
            />
          )}

          {activeSection === 'settings' && (
            <SettingsView
              key={activeCompany.id}
              company={activeCompany}
              settings={settings}
              onSaveCompany={(updated) => {
                setCompanies((prev) =>
                  prev.map((c) => (c.id === updated.id ? updated : c))
                );
                showToast('Şirket bilgileri kaydedildi.');
              }}
              onSaveSettings={(updated) => {
                setSettings(updated);
                showToast('Sistem ayarları kaydedildi.');
              }}
            />
          )}
        </main>
      </div>

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
