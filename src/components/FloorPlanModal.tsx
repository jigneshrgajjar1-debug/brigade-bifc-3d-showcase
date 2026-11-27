import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Layers,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { TOWER_FLOORS, type FloorData, type FloorUnit } from '../data/projectData';

interface FloorPlanModalProps {
  floorNumber: number | null;
  onClose: () => void;
  onChangeFloor: (floorNumber: number) => void;
  onSliceFloorIn3D: (floor: FloorData) => void;
}

export function FloorPlanModal({
  floorNumber,
  onClose,
  onChangeFloor,
  onSliceFloorIn3D,
}: FloorPlanModalProps) {
  const floor = useMemo(
    () => TOWER_FLOORS.find((f) => f.floorNumber === floorNumber) ?? null,
    [floorNumber]
  );

  const [hoveredUnitId, setHoveredUnitId] = useState<string | null>(null);
  const [selectedUnitId, setSelectedUnitId] = useState<string | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  // Reservation purchase form state
  const [buyerName, setBuyerName] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [acquisitionType, setAcquisitionType] = useState('Outright Purchase');
  const [paymentPlan, setPaymentPlan] = useState('Construction-Linked Milestone Plan');
  const [reservedRef, setReservedRef] = useState<string | null>(null);

  useEffect(() => {
    if (!floor) return;
    const firstAvailable =
      floor.units.find((u) => u.status === 'available') ?? floor.units[0];
    setSelectedUnitId(firstAvailable?.id ?? null);
    setHoveredUnitId(null);
    setCheckoutOpen(false);
    setReservedRef(null);
  }, [floor]);

  if (!floor) return null;

  const selectedUnit: FloorUnit | null =
    floor.units.find((u) => u.id === selectedUnitId) ?? floor.units[0] ?? null;

  const availableCount = floor.units.filter((u) => u.status === 'available').length;
  const fullFloorPrice = floor.units.reduce((acc, u) => acc + u.priceCrores, 0);

  const handleReserveSubmit = (e: FormEvent) => {
    e.preventDefault();
    const refCode = `BIFC-F${String(floor.floorNumber).padStart(2, '0')}-${selectedUnit?.unitNumber ?? 'ALL'}-${Math.floor(100 + Math.random() * 900)}`;
    setReservedRef(refCode);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E1115]/72 p-3 backdrop-blur-md sm:p-6">
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />

      <div className="relative z-10 flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#F6F3EC] text-[#14171A] shadow-2xl">
        {/* Top Floorplan Studio Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#14171A]/10 bg-[#0E1115] px-6 py-4 text-white">
          <div className="flex items-center gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#D4B483]/40 bg-[#D4B483]/15 font-mono text-sm font-semibold text-[#E5C896]">
              {floor.code}
            </div>
            <div>
              <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-[#D4B483] uppercase">
                <span>{floor.tier}</span>
                <span>·</span>
                <span>{floor.totalAreaSqFt.toLocaleString()} SQ FT PLATE</span>
                <span>·</span>
                <span>{floor.ceilingClear} CLEAR</span>
              </div>
              <h2 className="mt-0.5 font-serif text-xl font-normal text-white sm:text-2xl">
                {floor.title}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Quick Floor Prev/Next */}
            <div className="flex items-center rounded-full border border-white/15 bg-white/5 p-1">
              <button
                type="button"
                disabled={floor.floorNumber <= 1}
                onClick={() => onChangeFloor(Math.max(1, floor.floorNumber - 1))}
                className="rounded-full p-1.5 text-white/80 transition hover:bg-white/10 disabled:opacity-30 cursor-pointer"
                aria-label="Previous floor"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="px-2.5 font-mono text-xs text-[#E5C896]">
                Floor {floor.floorNumber} / 15
              </span>
              <button
                type="button"
                disabled={floor.floorNumber >= 15}
                onClick={() => onChangeFloor(Math.min(15, floor.floorNumber + 1))}
                className="rounded-full p-1.5 text-white/80 transition hover:bg-white/10 disabled:opacity-30 cursor-pointer"
                aria-label="Next floor"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => onSliceFloorIn3D(floor)}
              className="hidden items-center gap-1.5 rounded-full border border-[#D4B483]/40 bg-[#D4B483]/15 px-3.5 py-2 text-xs font-medium text-[#E5C896] transition hover:bg-[#D4B483] hover:text-[#0E1115] sm:inline-flex cursor-pointer"
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Slice in 3D View</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-white/15 p-2 text-white/75 transition hover:border-white/40 hover:text-white cursor-pointer"
              aria-label="Close floor plan"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Main Split Body: Left Interactive CAD Floorplan + Right Unit Purchase Dossier */}
        <div className="grid flex-1 overflow-y-auto lg:grid-cols-12">
          {/* Left 7 Cols: Interactive Full Floor Plan SVG */}
          <div className="flex flex-col justify-between border-b border-[#14171A]/10 bg-[#ECE7DC]/60 p-5 sm:p-7 lg:col-span-7 lg:border-r lg:border-b-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-mono text-[11px] tracking-[0.16em] text-[#66635C] uppercase">
                Interactive Architectural Floor Plan · Click Any Unit to Buy
              </div>
              <div className="flex items-center gap-3 font-mono text-[10px] text-[#4F4D47]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
                  Available ({availableCount})
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#B5925B]" />
                  Reserved
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#9CA3AF]" />
                  Sold
                </span>
              </div>
            </div>

            {/* Interactive SVG Architectural CAD Plan */}
            <div className="my-4 overflow-hidden rounded-2xl border border-[#14171A]/12 bg-white p-4 shadow-inner">
              <svg
                viewBox="0 0 800 420"
                className="h-auto w-full select-none"
                role="img"
                aria-label={`Interactive floor plan for Floor ${floor.floorNumber}`}
              >
                <defs>
                  <pattern
                    id="soldHatch"
                    width="8"
                    height="8"
                    patternTransform="rotate(45 0 0)"
                    patternUnits="userSpaceOnUse"
                  >
                    <line
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="8"
                      stroke="#CBD5E1"
                      strokeWidth="2"
                    />
                  </pattern>
                  <pattern
                    id="cadGrid"
                    width="20"
                    height="20"
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d="M 20 0 L 0 0 0 20"
                      fill="none"
                      stroke="rgba(20,23,26,0.04)"
                      strokeWidth="1"
                    />
                  </pattern>
                </defs>

                {/* CAD Grid Backdrop */}
                <rect x="0" y="0" width="800" height="420" fill="url(#cadGrid)" />

                {/* Facade Direction Labels */}
                <text
                  x="400"
                  y="22"
                  textAnchor="middle"
                  className="fill-[#66635C] font-mono text-[10px] tracking-[0.22em]"
                >
                  NORTH · MAIN BOULEVARD CURTAIN-WALL FACADE (48.0m)
                </text>
                <text
                  x="400"
                  y="406"
                  textAnchor="middle"
                  className="fill-[#66635C] font-mono text-[10px] tracking-[0.22em]"
                >
                  SOUTH · COURTYARD & GARDEN ELEVATION
                </text>

                {/* Outer Structural Slab Boundary */}
                <rect
                  x="38"
                  y="36"
                  width="724"
                  height="348"
                  rx="6"
                  fill="#F9F8F5"
                  stroke="#14171A"
                  strokeWidth="2.5"
                />

                {/* Vertical Travertine Solar Fins along North & South Facades */}
                {Array.from({ length: 15 }).map((_, i) => {
                  const fx = 58 + i * 48;
                  return (
                    <g key={fx}>
                      <rect x={fx} y="31" width="7" height="10" fill="#B5925B" rx="1" />
                      <rect x={fx} y="379" width="7" height="10" fill="#B5925B" rx="1" />
                    </g>
                  );
                })}

                {/* Selectable Commercial / Executive Units */}
                {floor.units.map((unit) => {
                  const isSelected = selectedUnit?.id === unit.id;
                  const isHovered = hoveredUnitId === unit.id;
                  const { x, y, w, h } = unit.svgRect;

                  let fill = '#F3F7F4';
                  let stroke = '#94A3B8';
                  if (unit.status === 'available') {
                    fill = isSelected ? '#0E1115' : isHovered ? '#F5ECD9' : '#EEF6F1';
                    stroke = isSelected ? '#D4B483' : isHovered ? '#B5925B' : '#10B981';
                  } else if (unit.status === 'reserved') {
                    fill = isSelected ? '#27221B' : isHovered ? '#FBF3E4' : '#FAF5EB';
                    stroke = isSelected ? '#D4B483' : '#D97706';
                  } else {
                    fill = isSelected ? '#1E293B' : 'url(#soldHatch)';
                    stroke = isSelected ? '#94A3B8' : '#CBD5E1';
                  }

                  const textDark = !isSelected;

                  return (
                    <g
                      key={unit.id}
                      onMouseEnter={() => setHoveredUnitId(unit.id)}
                      onMouseLeave={() => setHoveredUnitId(null)}
                      onClick={() => {
                        setSelectedUnitId(unit.id);
                        setCheckoutOpen(false);
                        setReservedRef(null);
                      }}
                      className="cursor-pointer transition-all"
                    >
                      <rect
                        x={x}
                        y={y}
                        width={w}
                        height={h}
                        rx="4"
                        fill={fill}
                        stroke={stroke}
                        strokeWidth={isSelected ? 3 : isHovered ? 2.2 : 1.5}
                      />

                      {/* Subtle architectural partition bay lines */}
                      <rect
                        x={x + 12}
                        y={y + 12}
                        width={w * 0.34}
                        height={h * 0.32}
                        fill="none"
                        stroke={textDark ? 'rgba(20,23,26,0.12)' : 'rgba(255,255,255,0.14)'}
                        strokeDasharray="3 3"
                      />
                      <rect
                        x={x + w - w * 0.28 - 12}
                        y={y + h - h * 0.3 - 12}
                        width={w * 0.28}
                        height={h * 0.3}
                        fill="none"
                        stroke={textDark ? 'rgba(20,23,26,0.12)' : 'rgba(255,255,255,0.14)'}
                        strokeDasharray="3 3"
                      />

                      {/* Unit Code Badge */}
                      <text
                        x={x + w / 2}
                        y={y + h / 2 - 14}
                        textAnchor="middle"
                        className="font-mono text-[11px] font-semibold tracking-[0.16em]"
                        fill={isSelected ? '#D4B483' : '#8C6A36'}
                      >
                        UNIT {unit.unitNumber} · {unit.wing} WING
                      </text>

                      {/* Unit Title */}
                      <text
                        x={x + w / 2}
                        y={y + h / 2 + 8}
                        textAnchor="middle"
                        className="font-serif text-[17px] font-medium"
                        fill={isSelected ? '#FFFFFF' : '#14171A'}
                      >
                        {unit.name}
                      </text>

                      {/* Area & Price / Status */}
                      <text
                        x={x + w / 2}
                        y={y + h / 2 + 30}
                        textAnchor="middle"
                        className="font-mono text-[11px]"
                        fill={isSelected ? 'rgba(255,255,255,0.75)' : '#66635C'}
                      >
                        {unit.areaSqFt.toLocaleString()} sq ft ·{' '}
                        {unit.status === 'sold'
                          ? 'SOLD'
                          : unit.status === 'reserved'
                            ? 'RESERVED'
                            : unit.priceFormatted}
                      </text>
                    </g>
                  );
                })}

                {/* Central Structural Lift & Stair Core */}
                <g>
                  <rect
                    x="352"
                    y="150"
                    width="96"
                    height="120"
                    rx="4"
                    fill="#14171A"
                    stroke="#D4B483"
                    strokeWidth="1.5"
                  />
                  <text
                    x="400"
                    y="196"
                    textAnchor="middle"
                    className="fill-[#D4B483] font-mono text-[9px] tracking-[0.18em]"
                  >
                    CORE
                  </text>
                  <text
                    x="400"
                    y="214"
                    textAnchor="middle"
                    className="fill-white font-sans text-[10px]"
                  >
                    6 High-Speed
                  </text>
                  <text
                    x="400"
                    y="228"
                    textAnchor="middle"
                    className="fill-white/70 font-sans text-[9px]"
                  >
                    Lifts & Fire Stairs
                  </text>
                  {/* Elevator doors ticks */}
                  {[166, 184, 236, 254].map((ly) => (
                    <rect
                      key={ly}
                      x="362"
                      y={ly}
                      width="14"
                      height="10"
                      fill="rgba(212,180,131,0.3)"
                      rx="1"
                    />
                  ))}
                </g>

                {/* Compass North Indicator */}
                <g transform="translate(744, 62)">
                  <circle r="14" fill="#0E1115" stroke="#D4B483" strokeWidth="1" />
                  <path d="M0,-8 L4,4 L0,1 L-4,4 Z" fill="#D4B483" />
                  <text
                    y="23"
                    textAnchor="middle"
                    className="fill-[#66635C] font-mono text-[9px] font-bold"
                  >
                    N
                  </text>
                </g>
              </svg>
            </div>

            {/* Floor Number Quick-Jump Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1">
                {TOWER_FLOORS.map((f) => {
                  const active = f.floorNumber === floor.floorNumber;
                  return (
                    <button
                      key={f.floorNumber}
                      type="button"
                      onClick={() => onChangeFloor(f.floorNumber)}
                      className={`h-7 min-w-8 rounded-md px-1.5 font-mono text-[11px] font-medium transition cursor-pointer ${
                        active
                          ? 'bg-[#0E1115] text-[#D4B483] shadow-xs'
                          : 'bg-white/80 text-[#4F4D47] hover:bg-white hover:text-[#14171A]'
                      }`}
                    >
                      {f.code}
                    </button>
                  );
                })}
              </div>
              <span className="font-mono text-[10px] text-[#66635C]">
                FULL FLOOR VALUE: ₹ {fullFloorPrice.toFixed(2)} Cr
              </span>
            </div>
          </div>

          {/* Right 5 Cols: Unit Specification & Direct Purchase / Reservation Flow */}
          <div className="flex flex-col justify-between bg-white p-6 sm:p-8 lg:col-span-5">
            {reservedRef ? (
              <div className="my-auto rounded-2xl border border-[#B5925B]/30 bg-[#F6F3EC] p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-600/15 text-emerald-700">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <div className="mt-4 font-mono text-[10px] tracking-[0.2em] text-[#8C6A36] uppercase">
                  Unit Hold Confirmed
                </div>
                <h3 className="mt-1 font-serif text-2xl font-medium text-[#14171A]">
                  Unit {selectedUnit?.unitNumber} Reserved
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4F4D47]">
                  Your purchase priority hold for <strong>{selectedUnit?.name}</strong> on Floor {floor.floorNumber} is logged. Our acquisition desk will dispatch the allotment letter and floor CAD pack shortly.
                </p>

                <div className="mt-5 space-y-2 rounded-xl border border-[#14171A]/10 bg-white p-4 font-mono text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#66635C]">ALLOTMENT REF</span>
                    <span className="font-semibold text-[#8C6A36]">{reservedRef}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#66635C]">UNIT</span>
                    <span>
                      {selectedUnit?.unitNumber} ({selectedUnit?.areaSqFt.toLocaleString()} sq ft)
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#66635C]">VALUATION</span>
                    <span>{selectedUnit?.priceFormatted}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#66635C]">PLAN</span>
                    <span className="text-right">{acquisitionType}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setReservedRef(null);
                    setCheckoutOpen(false);
                  }}
                  className="mt-6 w-full rounded-full bg-[#0E1115] py-3 text-xs font-medium tracking-wider text-white uppercase transition hover:bg-[#B5925B] cursor-pointer"
                >
                  Inspect Another Unit
                </button>
              </div>
            ) : checkoutOpen && selectedUnit ? (
              <form onSubmit={handleReserveSubmit} className="flex h-full flex-col justify-between">
                <div>
                  <button
                    type="button"
                    onClick={() => setCheckoutOpen(false)}
                    className="inline-flex items-center gap-1 font-mono text-[11px] text-[#8C6A36] hover:underline cursor-pointer"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Back to Unit Specs
                  </button>

                  <h3 className="mt-3 font-serif text-2xl font-normal text-[#14171A]">
                    Purchase Reservation · Unit {selectedUnit.unitNumber}
                  </h3>
                  <p className="mt-1 text-xs text-[#66635C]">
                    {selectedUnit.name} · {selectedUnit.areaSqFt.toLocaleString()} sq ft ·{' '}
                    <strong className="text-[#14171A]">{selectedUnit.priceFormatted}</strong>
                  </p>

                  <div className="mt-5 space-y-3.5">
                    <div>
                      <label className="block font-mono text-[10px] tracking-[0.14em] text-[#66635C] uppercase">
                        Buyer / Corporate Entity *
                      </label>
                      <input
                        type="text"
                        required
                        value={buyerName}
                        onChange={(e) => setBuyerName(e.target.value)}
                        placeholder="Meridian Capital Holdings"
                        className="mt-1 w-full rounded-xl border border-[#14171A]/15 bg-[#F6F3EC] px-3.5 py-2.5 text-sm outline-none focus:border-[#B5925B]"
                      />
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block font-mono text-[10px] tracking-[0.14em] text-[#66635C] uppercase">
                          Official Email *
                        </label>
                        <input
                          type="email"
                          required
                          value={buyerEmail}
                          onChange={(e) => setBuyerEmail(e.target.value)}
                          placeholder="acquisitions@firm.com"
                          className="mt-1 w-full rounded-xl border border-[#14171A]/15 bg-[#F6F3EC] px-3.5 py-2.5 text-sm outline-none focus:border-[#B5925B]"
                        />
                      </div>
                      <div>
                        <label className="block font-mono text-[10px] tracking-[0.14em] text-[#66635C] uppercase">
                          Phone *
                        </label>
                        <input
                          type="tel"
                          required
                          value={buyerPhone}
                          onChange={(e) => setBuyerPhone(e.target.value)}
                          placeholder="+91 98250 00000"
                          className="mt-1 w-full rounded-xl border border-[#14171A]/15 bg-[#F6F3EC] px-3.5 py-2.5 text-sm outline-none focus:border-[#B5925B]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-mono text-[10px] tracking-[0.14em] text-[#66635C] uppercase">
                        Acquisition Structure
                      </label>
                      <select
                        value={acquisitionType}
                        onChange={(e) => setAcquisitionType(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[#14171A]/15 bg-[#F6F3EC] px-3 py-2.5 text-sm outline-none focus:border-[#B5925B]"
                      >
                        <option>Outright Purchase</option>
                        <option>Full Floor Acquisition</option>
                        <option>Institutional Lease-to-Own</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-mono text-[10px] tracking-[0.14em] text-[#66635C] uppercase">
                        Payment Schedule
                      </label>
                      <select
                        value={paymentPlan}
                        onChange={(e) => setPaymentPlan(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[#14171A]/15 bg-[#F6F3EC] px-3 py-2.5 text-sm outline-none focus:border-[#B5925B]"
                      >
                        <option>Construction-Linked Milestone Plan</option>
                        <option>10% Booking + 90% On Possession</option>
                        <option>50 : 50 Executive Flexi Plan</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="mt-6 border-t border-[#14171A]/10 pt-4">
                  <div className="mb-3 flex items-center justify-between font-mono text-xs">
                    <span className="text-[#66635C]">PRIORITY HOLD DEPOSIT</span>
                    <span className="font-semibold text-[#14171A]">₹ 5,00,000 (Refundable)</span>
                  </div>
                  <button
                    type="submit"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0E1115] py-3.5 text-xs font-semibold tracking-wider text-white uppercase shadow-md transition hover:bg-[#B5925B] cursor-pointer"
                  >
                    <span>Confirm Unit Purchase Hold</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </form>
            ) : selectedUnit ? (
              <div className="flex h-full flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] tracking-[0.18em] text-[#8C6A36] uppercase">
                      Unit {selectedUnit.unitNumber} · {selectedUnit.wing} Wing
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 font-mono text-[10px] font-semibold uppercase ${
                        selectedUnit.status === 'available'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : selectedUnit.status === 'reserved'
                            ? 'bg-amber-50 text-amber-800 border border-amber-200'
                            : 'bg-slate-100 text-slate-600 border border-slate-200'
                      }`}
                    >
                      {selectedUnit.status}
                    </span>
                  </div>

                  <h3 className="mt-2 font-serif text-3xl font-normal text-[#14171A]">
                    {selectedUnit.name}
                  </h3>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-[#66635C]">
                    <Compass className="h-3.5 w-3.5 text-[#B5925B]" />
                    <span>Facing: {selectedUnit.facing}</span>
                  </p>

                  {/* Pricing & Dimension Grid */}
                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <div className="rounded-2xl bg-[#F6F3EC] p-4">
                      <div className="font-mono text-[10px] tracking-wider text-[#66635C] uppercase">
                        Guide Price
                      </div>
                      <div className="mt-1 font-serif text-2xl font-medium text-[#14171A]">
                        {selectedUnit.status === 'sold'
                          ? 'Sold Out'
                          : selectedUnit.priceFormatted}
                      </div>
                    </div>
                    <div className="rounded-2xl bg-[#F6F3EC] p-4">
                      <div className="font-mono text-[10px] tracking-wider text-[#66635C] uppercase">
                        Super Area
                      </div>
                      <div className="mt-1 font-serif text-2xl font-medium text-[#14171A]">
                        {selectedUnit.areaSqFt.toLocaleString()}{' '}
                        <span className="text-sm text-[#66635C]">sq ft</span>
                      </div>
                    </div>
                    <div className="rounded-2xl bg-[#F6F3EC] p-4">
                      <div className="font-mono text-[10px] tracking-wider text-[#66635C] uppercase">
                        Net Carpet
                      </div>
                      <div className="mt-1 font-mono text-sm font-semibold text-[#14171A]">
                        {selectedUnit.carpetSqFt.toLocaleString()} sq ft
                      </div>
                    </div>
                    <div className="rounded-2xl bg-[#F6F3EC] p-4">
                      <div className="font-mono text-[10px] tracking-wider text-[#66635C] uppercase">
                        Parking Allocation
                      </div>
                      <div className="mt-1 font-mono text-sm font-semibold text-[#14171A]">
                        {selectedUnit.parkingBays} Covered Bays
                      </div>
                    </div>
                  </div>

                  {/* Unit Highlights */}
                  <div className="mt-5">
                    <div className="font-mono text-[10px] tracking-[0.16em] text-[#66635C] uppercase">
                      Suite Highlights
                    </div>
                    <ul className="mt-2.5 space-y-2">
                      {selectedUnit.highlights.map((item) => (
                        <li
                          key={item}
                          className="flex items-center gap-2 text-xs text-[#14171A]"
                        >
                          <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#B5925B]" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Quick Unit List Chips */}
                  <div className="mt-5 border-t border-[#14171A]/10 pt-4">
                    <div className="font-mono text-[10px] tracking-[0.16em] text-[#66635C] uppercase">
                      All Units on Floor {floor.floorNumber}
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      {floor.units.map((u) => (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() => setSelectedUnitId(u.id)}
                          className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition cursor-pointer ${
                            u.id === selectedUnit.id
                              ? 'border-[#0E1115] bg-[#0E1115] text-white'
                              : 'border-[#14171A]/12 bg-[#F6F3EC] text-[#14171A] hover:border-[#B5925B]'
                          }`}
                        >
                          <span className="font-mono font-semibold">{u.unitNumber}</span>
                          <span
                            className={`text-[10px] uppercase ${
                              u.id === selectedUnit.id
                                ? 'text-[#D4B483]'
                                : u.status === 'available'
                                  ? 'text-emerald-700'
                                  : 'text-[#66635C]'
                            }`}
                          >
                            {u.status}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Primary Purchase CTA */}
                <div className="mt-6 border-t border-[#14171A]/10 pt-4">
                  {selectedUnit.status === 'available' ? (
                    <button
                      type="button"
                      onClick={() => setCheckoutOpen(true)}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0E1115] py-3.5 text-xs font-semibold tracking-wider text-white uppercase shadow-lg transition hover:bg-[#B5925B] cursor-pointer"
                    >
                      <Building2 className="h-4 w-4" />
                      <span>Select & Buy Unit {selectedUnit.unitNumber}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  ) : (
                    <div className="flex items-center justify-between rounded-xl border border-[#14171A]/12 bg-[#F6F3EC] px-4 py-3 text-xs text-[#4F4D47]">
                      <span className="flex items-center gap-2">
                        <ShieldCheck className="h-4 w-4 text-[#B5925B]" />
                        This unit is currently <strong>{selectedUnit.status}</strong>.
                      </span>
                      <button
                        type="button"
                        onClick={() => setCheckoutOpen(true)}
                        className="font-semibold text-[#8C6A36] underline cursor-pointer"
                      >
                        Join Waitlist
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
