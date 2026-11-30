import { useRef, useState } from 'react';
import {
  AlertCircle,
  Clock,
  LocateFixed,
  Minus,
  Navigation,
  Plus,
  Route,
  Store,
  Truck,
  X,
} from 'lucide-react';
import type { Customer, Driver, Vehicle } from '../types/cyroute';
import { formatFreshness } from '../utils/cyrouteLogic';
import { DriverMapStatusBadge, ShiftStatusBadge } from './StatusBadge';

interface LiveFleetMapProps {
  companyId: string;
  drivers: Driver[];
  customers: Customer[];
  vehiclesById: Record<string, Vehicle>;
  selectedDriverId: string | null;
  onSelectDriver: (driverId: string | null) => void;
  onInspectDriver?: (driverId: string) => void;
  focusCustomer?: Customer | null;
  heightClass?: string;
  compact?: boolean;
  disableInlinePopup?: boolean;
}

export function LiveFleetMap({
  companyId,
  drivers,
  customers,
  vehiclesById,
  selectedDriverId,
  onSelectDriver,
  onInspectDriver,
  focusCustomer = null,
  heightClass = 'h-[440px]',
  compact = false,
  disableInlinePopup = false,
}: LiveFleetMapProps) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [showRoutes, setShowRoutes] = useState(true);
  const [showCustomers, setShowCustomers] = useState(!compact);
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);

  const selectedDriver = drivers.find((d) => d.id === selectedDriverId) ?? null;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    setDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setPan({
      x: Math.max(-220, Math.min(220, dragStartRef.current.panX + dx)),
      y: Math.max(-160, Math.min(160, dragStartRef.current.panY + dy)),
    });
  };

  const handlePointerUp = () => {
    setDragging(false);
    dragStartRef.current = null;
  };

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const districtLabels = (() => {
    if (companyId === 'co-ege') {
      return [
        { name: 'Karşıyaka', x: 330, y: 265 },
        { name: 'Bornova', x: 560, y: 215 },
        { name: 'Alsancak', x: 390, y: 365 },
        { name: 'Kemalpaşa', x: 760, y: 295 },
      ];
    }
    if (companyId === 'co-anadolu') {
      return [
        { name: 'Yenimahalle', x: 405, y: 215 },
        { name: 'Çankaya', x: 525, y: 375 },
        { name: 'Etimesgut', x: 265, y: 295 },
        { name: 'Ostim', x: 375, y: 165 },
      ];
    }
    return [
      { name: 'İkitelli OSB', x: 145, y: 145 },
      { name: 'Şişli', x: 445, y: 185 },
      { name: 'Bakırköy', x: 235, y: 335 },
      { name: 'Ümraniye', x: 745, y: 215 },
      { name: 'Kadıköy', x: 630, y: 418 },
      { name: 'Pendik', x: 845, y: 418 },
    ];
  })();

  return (
    <div
      data-testid="live-fleet-map"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      className={`relative w-full ${heightClass} overflow-hidden rounded-xl border border-slate-200 bg-[#EDF1F5] select-none ${
        dragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
    >
      {/* Zoomable & Pannable Vector Map Canvas */}
      <div
        className="w-full h-full transition-transform duration-150 ease-out origin-center"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
        }}
      >
        <svg
          viewBox="0 0 1000 640"
          className="w-full h-full block"
          preserveAspectRatio="none"
          aria-label="Operasyon bölgesi canlı filo haritası"
        >
          {/* Base Urban Surface */}
          <rect width="1000" height="640" fill="#F1F4F8" />

          {/* Subtle Urban Block Texture */}
          <g fill="#E9EEF4" opacity="0.7">
            <rect x="75" y="90" width="90" height="55" rx="6" />
            <rect x="295" y="105" width="75" height="45" rx="6" />
            <rect x="640" y="95" width="110" height="60" rx="6" />
            <rect x="145" y="250" width="80" height="48" rx="6" />
            <rect x="710" y="310" width="95" height="55" rx="6" />
          </g>

          {/* Subtle Street Grid */}
          <g stroke="#E3E8F0" strokeWidth="1">
            {Array.from({ length: 19 }).map((_, idx) => (
              <line key={`v-${idx}`} x1={(idx + 1) * 50} y1="0" x2={(idx + 1) * 50} y2="640" />
            ))}
            {Array.from({ length: 12 }).map((_, idx) => (
              <line key={`h-${idx}`} x1="0" y1={(idx + 1) * 50} x2="1000" y2={(idx + 1) * 50} />
            ))}
          </g>

          {/* Regional Water & Coastline */}
          {companyId === 'co-marmara' && (
            <g>
              {/* Shoreline glow */}
              <path
                d="M518 0 C533 120, 503 220, 518 335 C528 415, 513 440, 493 470 L0 640 L1000 640 L1000 538 C860 523, 760 493, 680 443 C600 393, 565 403, 545 358 C532 250, 562 125, 548 0 Z"
                fill="#C7DBEE"
              />
              <path
                d="M522 0 C537 120, 507 220, 522 335 C532 415, 517 440, 497 470 L0 640 L1000 640 L1000 544 C860 529, 760 499, 680 449 C600 399, 565 409, 545 364 C532 250, 562 125, 548 0 Z"
                fill="#DAE7F4"
              />
              {/* Parks / Green Zones */}
              <ellipse cx="472" cy="106" rx="56" ry="30" fill="#DFECE2" />
              <ellipse cx="785" cy="158" rx="64" ry="34" fill="#DFECE2" />
              <ellipse cx="165" cy="435" rx="46" ry="22" fill="#DFECE2" />
            </g>
          )}
          {companyId === 'co-ege' && (
            <path
              d="M0 320 C160 305, 290 330, 385 385 C425 410, 380 490, 260 560 L0 640 Z"
              fill="#DAE7F4"
            />
          )}

          {/* Secondary Local Roads */}
          <g fill="none" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" opacity="0.9">
            <path d="M120 120 Q240 240 380 265" />
            <path d="M210 50 L270 500" />
            <path d="M430 60 L405 430" />
            <path d="M680 80 L645 450" />
            <path d="M770 175 L845 450" />
          </g>

          {/* Major Arterial Highways */}
          <g fill="none" strokeLinecap="round">
            {/* TEM / O-7 Corridor */}
            <path d="M40 165 Q290 195 530 190 T965 250" stroke="#FFFFFF" strokeWidth="11" />
            <path d="M40 165 Q290 195 530 190 T965 250" stroke="#FCD34D" strokeWidth="3.5" />
            {/* E-5 / D-100 Corridor */}
            <path d="M35 345 Q280 355 520 315 T975 495" stroke="#FFFFFF" strokeWidth="10" />
            <path d="M35 345 Q280 355 520 315 T975 495" stroke="#CBD5E1" strokeWidth="2.5" />
          </g>

          {/* Driver Route Trails */}
          {showRoutes &&
            !focusCustomer &&
            drivers.map((driver) => {
              if (driver.routeTrail.length < 2) return null;
              const points = driver.routeTrail.map((p) => `${p.x},${p.y}`).join(' ');
              const isSelected = driver.id === selectedDriverId;
              return (
                <polyline
                  key={`trail-${driver.id}`}
                  points={points}
                  fill="none"
                  stroke={isSelected ? '#EA580C' : '#2563EB'}
                  strokeWidth={isSelected ? '3.5' : '2'}
                  strokeDasharray="6 5"
                  strokeOpacity={isSelected ? 0.95 : 0.45}
                />
              );
            })}

          {/* Customer Pins */}
          {showCustomers &&
            !focusCustomer &&
            customers.map((customer) => (
              <g
                key={`cust-${customer.id}`}
                transform={`translate(${customer.location.x}, ${customer.location.y})`}
              >
                <circle r={5.5} fill="#FFFFFF" stroke="#475569" strokeWidth="2" />
              </g>
            ))}
        </svg>

        {/* Undistorted HTML Highway Shields & District Labels */}
        {companyId === 'co-marmara' && (
          <div className="pointer-events-none">
            <span
              style={{ left: '32.9%', top: '28%' }}
              className="absolute -translate-x-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded bg-white border border-amber-400 text-[9px] font-bold text-amber-800 leading-none shadow-2xs"
            >
              O-7
            </span>
            <span
              style={{ left: '35.2%', top: '52.4%' }}
              className="absolute -translate-x-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded bg-white border border-slate-300 text-[9px] font-bold text-slate-600 leading-none shadow-2xs"
            >
              D-100
            </span>
          </div>
        )}
        <div className="pointer-events-none">
          {districtLabels.map((d) => (
            <span
              key={d.name}
              style={{ left: `${(d.x / 1000) * 100}%`, top: `${(d.y / 640) * 100}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 text-[10.5px] font-semibold tracking-[0.02em] text-slate-500 whitespace-nowrap"
            >
              {d.name}
            </span>
          ))}
        </div>

        {/* Focused Customer Pin (Customer Detail Mini-Map) */}
        {focusCustomer && (
          <div
            style={{
              left: `${(focusCustomer.location.x / 1000) * 100}%`,
              top: `${(focusCustomer.location.y / 640) * 100}%`,
            }}
            className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-10 pointer-events-none"
          >
            <span className="flex items-center justify-center w-8 h-8 rounded-full bg-orange-500/20">
              <span className="w-4 h-4 rounded-full bg-orange-600 border-2 border-white shadow-sm" />
            </span>
            <span className="mt-1 px-2 py-0.5 rounded bg-slate-900 text-white text-[11px] font-medium shadow-sm whitespace-nowrap">
              {focusCustomer.name}
            </span>
          </div>
        )}

        {/* Interactive HTML Driver Markers */}
        {!focusCustomer &&
          drivers.map((driver) => {
            const leftPct = (driver.location.x / 1000) * 100;
            const topPct = (driver.location.y / 640) * 100;
            const isSelected = driver.id === selectedDriverId;
            const freshness = formatFreshness(driver.lastLocationMinutesAgo);
            const isOfflineOrStale = driver.mapStatus === 'Çevrimdışı' || freshness.isStale;

            const bg =
              driver.mapStatus === 'Aktif'
                ? '#16A34A'
                : driver.mapStatus === 'Bekliyor'
                ? '#D97706'
                : '#64748B';

            const halo =
              driver.mapStatus === 'Aktif'
                ? 'rgba(22, 163, 74, 0.22)'
                : driver.mapStatus === 'Bekliyor'
                ? 'rgba(217, 119, 6, 0.22)'
                : 'rgba(100, 116, 139, 0.14)';

            return (
              <button
                key={driver.id}
                type="button"
                aria-label={`Şoför konumu: ${driver.name} (${driver.mapStatus})`}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectDriver(isSelected ? null : driver.id);
                }}
                style={{
                  left: `${leftPct}%`,
                  top: `${topPct}%`,
                }}
                className="absolute -translate-x-1/2 -translate-y-1/2 group focus-visible:outline-none z-10"
              >
                <span className="relative flex flex-col items-center">
                  <span
                    className="flex items-center justify-center w-9 h-9 rounded-full transition-transform duration-150 group-hover:scale-110"
                    style={{ backgroundColor: halo }}
                  >
                    <span
                      className={`w-7 h-7 rounded-full text-white text-[10px] font-semibold flex items-center justify-center shadow-sm ${
                        isSelected
                          ? 'ring-2 ring-orange-500 ring-offset-1 border-2 border-white scale-110'
                          : isOfflineOrStale
                          ? 'border-2 border-dashed border-white/80 opacity-85'
                          : 'border-2 border-white'
                      }`}
                      style={{ backgroundColor: bg }}
                    >
                      {driver.initials}
                    </span>
                  </span>

                  {/* Stale / Offline Timestamp Flag */}
                  {isOfflineOrStale && !compact && (
                    <span
                      title="Eski veya çevrimdışı konum"
                      className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-white border border-slate-200 flex items-center justify-center shadow-xs"
                    >
                      <AlertCircle className="w-2.5 h-2.5 text-red-600" aria-hidden="true" />
                    </span>
                  )}

                  {!compact && (
                    <span
                      className={`mt-0.5 px-1.5 py-0.5 rounded border text-[10px] font-medium shadow-xs whitespace-nowrap ${
                        isSelected
                          ? 'bg-slate-900 text-white border-slate-900'
                          : isOfflineOrStale
                          ? 'bg-slate-100/95 text-slate-600 border-slate-300'
                          : 'bg-white/95 text-slate-800 border-slate-200'
                      }`}
                    >
                      {driver.name.split(' ')[0]}
                      {isOfflineOrStale ? ` · ${freshness.label}` : ''}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
      </div>

      {/* Top Left Minimal Layer Controls */}
      {!focusCustomer && (
        <div className="absolute top-3 left-3 flex items-center gap-1.5 z-20">
          <button
            type="button"
            onClick={() => setShowRoutes((v) => !v)}
            aria-pressed={showRoutes}
            className={`h-8 px-2.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors shadow-xs ${
              showRoutes
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white/95 text-slate-700 border-slate-200 hover:bg-white'
            }`}
          >
            <Route className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Rota</span>
          </button>
          <button
            type="button"
            onClick={() => setShowCustomers((v) => !v)}
            aria-pressed={showCustomers}
            className={`h-8 px-2.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors shadow-xs ${
              showCustomers
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white/95 text-slate-700 border-slate-200 hover:bg-white'
            }`}
          >
            <Store className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Müşteri</span>
          </button>
        </div>
      )}

      {/* Top Right Zoom Controls */}
      <div className="absolute top-3 right-3 flex flex-col bg-white border border-slate-200 rounded-lg shadow-xs overflow-hidden z-20">
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(1.8, Number((z + 0.2).toFixed(1))))}
          aria-label="Haritayı yakınlaştır"
          className="w-8 h-8 flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-50 border-b border-slate-200"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.2).toFixed(1))))}
          aria-label="Haritayı uzaklaştır"
          className="w-8 h-8 flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-50 border-b border-slate-200"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={resetView}
          aria-label="Harita görünümünü sıfırla"
          className="w-8 h-8 flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-50"
        >
          <LocateFixed className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Bottom Left Compact Legend */}
      {!focusCustomer && (
        <div className="absolute bottom-3 left-3 bg-white/95 border border-slate-200 rounded-lg px-2.5 py-1.5 flex items-center gap-3 text-[11px] text-slate-600 shadow-xs z-20">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" aria-hidden="true" />
            Aktif
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-600" aria-hidden="true" />
            Bekliyor
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-500" aria-hidden="true" />
            Eski / Çevrimdışı
          </span>
        </div>
      )}

      {/* Compact Floating Popup (Used on Overview Map when right panel isn't docked) */}
      {selectedDriver && !focusCustomer && !disableInlinePopup && (
        <div
          role="dialog"
          aria-label={`Şoför bilgisi: ${selectedDriver.name}`}
          className="absolute bottom-3 right-3 w-[300px] max-w-[calc(100%-24px)] bg-white border border-slate-200 rounded-xl shadow-lg p-3.5 z-30"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="w-9 h-9 rounded-full text-white text-xs font-semibold flex items-center justify-center shrink-0"
                style={{ backgroundColor: selectedDriver.avatarColor }}
              >
                {selectedDriver.initials}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-slate-900 truncate">
                  {selectedDriver.name}
                </div>
                <div className="text-[11px] text-slate-500 truncate">
                  {selectedDriver.lastLocationLabel}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onSelectDriver(null)}
              aria-label="Şoför penceresini kapat"
              className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <ShiftStatusBadge status={selectedDriver.shiftStatus} />
            <DriverMapStatusBadge status={selectedDriver.mapStatus} />
          </div>

          <div className="mt-3 pt-2.5 border-t border-slate-100 space-y-1.5 text-xs">
            <div className="flex items-center justify-between text-slate-600">
              <span className="inline-flex items-center gap-1.5 text-slate-500">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                Son konum
              </span>
              <span
                className={`font-medium tabular-nums ${
                  formatFreshness(selectedDriver.lastLocationMinutesAgo).isStale
                    ? 'text-red-600'
                    : 'text-slate-900'
                }`}
              >
                {formatFreshness(selectedDriver.lastLocationMinutesAgo).label}
              </span>
            </div>

            <div className="flex items-center justify-between text-slate-600">
              <span className="inline-flex items-center gap-1.5 text-slate-500">
                <Truck className="w-3.5 h-3.5" aria-hidden="true" />
                Araç
              </span>
              <span className="font-mono text-[11px] font-medium text-slate-900">
                {selectedDriver.vehicleId && vehiclesById[selectedDriver.vehicleId]
                  ? `${vehiclesById[selectedDriver.vehicleId].plate} · ${
                      vehiclesById[selectedDriver.vehicleId].model
                    }`
                  : 'Atanmadı'}
              </span>
            </div>

            <div className="flex items-center justify-between text-slate-600">
              <span className="inline-flex items-center gap-1.5 text-slate-500">
                <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                Hedef
              </span>
              <span className="font-medium text-slate-900 truncate max-w-[165px]">
                {selectedDriver.currentDestination}
              </span>
            </div>
          </div>

          {onInspectDriver && (
            <button
              type="button"
              onClick={() => onInspectDriver(selectedDriver.id)}
              className="mt-3 w-full py-1.5 px-3 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors"
            >
              Şoför Detayını Aç
            </button>
          )}
        </div>
      )}
    </div>
  );
}
