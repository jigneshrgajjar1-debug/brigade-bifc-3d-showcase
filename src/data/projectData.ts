export interface CameraPreset {
  id: string;
  code: string;
  label: string;
  subtitle: string;
  position: [number, number, number];
  target: [number, number, number];
  fov?: number;
}

export interface StoryChapter {
  id: string;
  index: string;
  eyebrow: string;
  title: string;
  emphasis: string;
  body: string;
  presetId: string;
  sliceHeight: number;
  metricLabel: string;
  metricValue: string;
}

export interface BuildingHotspot {
  id: string;
  code: string;
  title: string;
  category: string;
  elevationLabel: string;
  worldPosition: [number, number, number];
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  summary: string;
  specs: { label: string; value: string }[];
}

export type UnitStatus = 'available' | 'reserved' | 'sold';

export interface FloorUnit {
  id: string;
  unitNumber: string;
  name: string;
  wing: 'NW' | 'NE' | 'SW' | 'SE' | 'WEST' | 'EAST';
  facing: string;
  areaSqFt: number;
  carpetSqFt: number;
  priceCrores: number;
  priceFormatted: string;
  parkingBays: number;
  status: UnitStatus;
  highlights: string[];
  // Normalized coordinates inside the 800x420 SVG floorplan
  svgRect: { x: number; y: number; w: number; h: number };
}

export interface FloorData {
  floorNumber: number;
  code: string;
  title: string;
  tier: 'Podium' | 'Main Tower' | 'Sky Colonnade';
  yMin: number;
  yMax: number;
  // Exact 3D bounding box for hover/select volume
  boxCenter: [number, number, number];
  boxSize: [number, number, number];
  ceilingClear: string;
  totalAreaSqFt: number;
  description: string;
  units: FloorUnit[];
}

export interface ArchitecturalZone {
  id: string;
  level: string;
  shortTag: string;
  name: string;
  areaSqFt: string;
  orientation: string;
  status: 'Available' | 'Reserved' | 'Flagship';
  materials: string[];
  description: string;
  presetId: string;
  hotspotId: string;
  sliceHeight: number;
  defaultFloor: number;
}

export interface MaterialPaletteItem {
  id: string;
  code: string;
  name: string;
  origin: string;
  finish: string;
  application: string;
  swatchStyle: string;
}

export interface PortfolioProject {
  id: string;
  year: string;
  title: string;
  location: string;
  typology: string;
  area: string;
  status: string;
  summary: string;
  highlights: string[];
}

export const DESKTOP_SPLAT_URL =
  import.meta.env.VITE_SPLAT_URL ||
  `${import.meta.env.BASE_URL}models/3DGS_converted.spz`;

export const MOBILE_SPLAT_URL =
  import.meta.env.VITE_MOBILE_SPLAT_URL ||
  `${import.meta.env.BASE_URL}models/3DGS_mobile.spz`;

export const EDITED_SPLAT_URL =
  import.meta.env.VITE_EDITED_SPLAT_URL ||
  `${import.meta.env.BASE_URL}models/PHOTOS_dataset_20261128-221204_edited.spz`;

export const DEFAULT_SPLAT_URL = DESKTOP_SPLAT_URL;

export type SplatModelId = 'desktop' | 'mobile' | 'edited';

export interface SplatModelAlignment {
  rotation: [number, number, number];
  position: [number, number, number];
  scale: number;
}

export interface SplatModelOption {
  id: SplatModelId;
  shortLabel: string;
  label: string;
  filename: string;
  sizeLabel: string;
  url: string;
  showPlinth: boolean;
  alignment: SplatModelAlignment;
}

export function isMobileViewport(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent
    ) || window.matchMedia('(max-width: 767px)').matches
  );
}

// Alignment calculated from 3DGS_converted.splat spatial bounds:
// Raw scene uses -Y up with ground/street plane at Y = +2.75 and tower centered near (-5.0, 0.0, -1.23).
// Rotating X by Math.PI flips -Y to +Y up; translating (+5.0, +2.75, -1.23) places street level at Y = 0.00m.
export const DEFAULT_MODEL_ALIGNMENT = {
  rotationX: Math.PI,
  position: [5.0, 2.75, -1.23] as [number, number, number],
};

// Alignment for PHOTOS_dataset_20261128-221204_edited.spz:
// Raw scene uses +Z up, ~14.1x metric scale (ground at Z = -51.50, tower rotated -12.90 deg in XY).
// Euler XYZ (pi/2, pi, +12.90 deg) maps (+Z -> +Y up, +V -> +Z front, -U -> +X right) without mirroring,
// while scale = 0.071 and position [0.2156, 3.6515, -0.3135] match the 3DGS tower box & 0.00m street plane.
export const SPLAT_MODELS: SplatModelOption[] = [
  {
    id: 'desktop',
    shortLabel: '3DGS Full',
    label: 'Full Surrounding Scene',
    filename: '3DGS_converted.spz',
    sizeLabel: '14.39 MB',
    url: DESKTOP_SPLAT_URL,
    showPlinth: false,
    alignment: {
      rotation: [DEFAULT_MODEL_ALIGNMENT.rotationX, 0, 0],
      position: DEFAULT_MODEL_ALIGNMENT.position,
      scale: 1.0,
    },
  },
  {
    id: 'mobile',
    shortLabel: 'Mobile Crop',
    label: 'Tower-Only Plinth Crop',
    filename: '3DGS_mobile.spz',
    sizeLabel: '6.57 MB',
    url: MOBILE_SPLAT_URL,
    showPlinth: true,
    alignment: {
      rotation: [DEFAULT_MODEL_ALIGNMENT.rotationX, 0, 0],
      position: DEFAULT_MODEL_ALIGNMENT.position,
      scale: 1.0,
    },
  },
  {
    id: 'edited',
    shortLabel: 'SH3 Edited',
    label: 'Photo Dataset SH3 Scan',
    filename: 'PHOTOS_dataset_20261128-221204_edited.spz',
    sizeLabel: '21.16 MB',
    url: EDITED_SPLAT_URL,
    showPlinth: false,
    alignment: {
      rotation: [Math.PI / 2, Math.PI, 0.225147],
      position: [0.2156, 3.6515, -0.3135],
      scale: 0.071,
    },
  },
];

export function getDefaultSplatModelId(): SplatModelId {
  return isMobileViewport() ? 'mobile' : 'desktop';
}

export const CAMERA_PRESETS: CameraPreset[] = [
  {
    id: 'hero',
    code: '01',
    label: 'Exterior',
    subtitle: 'Signature 3/4 architectural approach',
    position: [6.2, 2.85, 7.8],
    target: [-0.95, 2.25, 0.45],
    fov: 45,
  },
  {
    id: 'facade',
    code: '02',
    label: 'Facade',
    subtitle: 'Full-height front travertine & glazing elevation',
    position: [-0.2, 2.25, 8.8],
    target: [0.0, 2.35, 0.1],
    fov: 46,
  },
  {
    id: 'rooftop',
    code: '03',
    label: 'Sky Crown',
    subtitle: 'Colonnade pergola & upper MEP horizon',
    position: [4.8, 5.45, 4.3],
    target: [-0.1, 3.55, -0.1],
    fov: 44,
  },
  {
    id: 'courtyard',
    code: '04',
    label: 'Plaza',
    subtitle: 'Boulevard approach & double-height podium',
    position: [-5.8, 1.85, 6.5],
    target: [-0.2, 1.95, 0.5],
    fov: 47,
  },
  {
    id: 'aerial',
    code: '05',
    label: 'Aerial',
    subtitle: 'Elevated urban context & master footprint',
    position: [8.6, 7.9, 8.6],
    target: [0.0, 1.7, 0.0],
    fov: 44,
  },
];

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    id: 'arrival',
    index: '01',
    eyebrow: '15-STORY ARCHITECTURAL LANDMARK',
    title: 'Monolithic Rhythm in',
    emphasis: 'Stone & Light.',
    body: 'Hover directly over any of the 15 floors on the 3D building to inspect floorplate availability, open interactive CAD floor plans, and reserve individual commercial suites.',
    presetId: 'hero',
    sliceHeight: 6.0,
    metricLabel: 'TOWER LEVELS',
    metricValue: '15 Stories · Grade A',
  },
  {
    id: 'envelope',
    index: '02',
    eyebrow: 'FACADE ENGINEERING',
    title: 'Calibrated Shade &',
    emphasis: 'Daylight Depth.',
    body: 'Deep rhythmic sandstone fins modulate afternoon glare across nine curtain-wall stories, crowned by three recessed terrace and colonnade levels.',
    presetId: 'facade',
    sliceHeight: 6.0,
    metricLabel: 'COLUMN-FREE SPAN',
    metricValue: '10.8m Post-Tensioned',
  },
  {
    id: 'section',
    index: '03',
    eyebrow: 'STRUCTURAL ANATOMY',
    title: 'Horizontal Floor',
    emphasis: 'Section Clarity.',
    body: 'Real-time GPU volumetric slicing reveals clean floorplate geometry, perimeter structural cores, and double-height arrival volume beneath the upper executive bays.',
    presetId: 'rooftop',
    sliceHeight: 2.85,
    metricLabel: 'FLOOR EFFICIENCY',
    metricValue: '82% Net Usable',
  },
  {
    id: 'plaza',
    index: '04',
    eyebrow: 'URBAN THRESHOLD',
    title: 'Seamless Boulevard',
    emphasis: 'Arrival Forecourt.',
    body: 'A shaded drop-off apron and three-level arrival podium connect directly to native avenue planting and granite-paved pedestrian promenades.',
    presetId: 'courtyard',
    sliceHeight: 6.0,
    metricLabel: 'CERTIFICATION',
    metricValue: 'IGBC Platinum',
  },
];

export const BUILDING_HOTSPOTS: BuildingHotspot[] = [
  {
    id: 'crown',
    code: '01',
    title: 'Colonnade Sky Crown (F13–15)',
    category: 'Levels 13–15 · Terrace & Crown',
    elevationLabel: 'SKY CROWN',
    worldPosition: [0.0, 4.32, 0.45],
    cameraPosition: [3.8, 5.25, 4.2],
    cameraTarget: [0.0, 3.8, 0.2],
    summary:
      'Architectural colonnade frame crowning Levels 13, 14, and 15 above the landscaped terrace deck, integrating panoramic executive suites and screened MEP plant.',
    specs: [
      { label: 'Parapet Span', value: '42m Clear' },
      { label: 'Solar Deck', value: '85 kWp Array' },
      { label: 'Standard', value: 'IGBC Platinum' },
    ],
  },
  {
    id: 'facade',
    code: '02',
    title: 'Travertine Fin Bay (F04–12)',
    category: 'Levels 04–12 · Tower',
    elevationLabel: 'MID-TOWER',
    worldPosition: [0.35, 2.15, 0.92],
    cameraPosition: [0.85, 2.45, 6.4],
    cameraTarget: [0.15, 2.25, 0.3],
    summary:
      'Nine stories of rhythmic travertine-clad solar fins paired with double low-E argon curtain walling engineered for acoustic calm and passive thermal efficiency.',
    specs: [
      { label: 'Glazing', value: 'Double Low-E' },
      { label: 'Fin Module', value: '2.4m Grid' },
      { label: 'Acoustics', value: 'STC 46' },
    ],
  },
  {
    id: 'pavilion',
    code: '03',
    title: 'West Corner Terrace Suite (F14)',
    category: 'Level 14 · BIFC Crown',
    elevationLabel: 'LEVEL 14',
    worldPosition: [-1.85, 3.78, 0.85],
    cameraPosition: [-5.8, 3.55, 5.0],
    cameraTarget: [-1.1, 2.95, 0.3],
    summary:
      'Corner panoramic suite rising directly above the Level 13 landscaped terrace deck behind the signature BIFC colonnade beams.',
    specs: [
      { label: 'Floorplate', value: '11,800 sq ft' },
      { label: 'Slab Height', value: '4.15m Clear' },
      { label: 'Span Grid', value: '10.8m Bays' },
    ],
  },
  {
    id: 'plaza',
    code: '04',
    title: 'Podium Lobby & Canopy (F01–03)',
    category: 'Levels 01–03 · Arrival',
    elevationLabel: 'PODIUM',
    worldPosition: [0.15, 0.65, 1.35],
    cameraPosition: [3.4, 1.65, 6.1],
    cameraTarget: [0.1, 1.0, 0.6],
    summary:
      'Three-level arrival podium with a double-height recessed canopy, bordered by native avenue trees, covered drop-off bay, and granite paving.',
    specs: [
      { label: 'Atrium Clear', value: '7.2m Height' },
      { label: 'Drop-Off', value: '4-Car Bay' },
      { label: 'Access', value: 'Step-Free' },
    ],
  },
  {
    id: 'courtyard',
    code: '05',
    title: 'East Wing Masonry Flank',
    category: 'Core & Side Elevation',
    elevationLabel: 'EAST WING',
    worldPosition: [2.34, 2.15, 0.05],
    cameraPosition: [6.6, 2.55, 3.2],
    cameraTarget: [1.0, 2.15, -0.1],
    summary:
      'Punched-window sandstone and concrete wing housing six high-speed elevators, pressurized fire stairs, and shaded east-facing studio plates.',
    specs: [
      { label: 'Efficiency', value: '82% Net' },
      { label: 'Vertical Core', value: '6 High-Speed' },
      { label: 'WWR Ratio', value: '38% Shaded' },
    ],
  },
];

// Exact 15-story floor bounds calibrated directly against the left masonry window rows & spandrel slabs:
// Floors 01-03 (Podium): 0.02m .. 0.90m
// Floors 04-12 (9-story curtain-wall shaft): 0.90m .. 3.34m
// Floors 13-15 (3-story colonnade & terrace crown): 3.34m .. 4.30m
const MEASURED_FLOOR_RANGES: {
  yMin: number;
  yMax: number;
  tier: FloorData['tier'];
}[] = [
  { yMin: 0.02, yMax: 0.25, tier: 'Podium' },        // F01 Ground Lobby
  { yMin: 0.25, yMax: 0.60, tier: 'Podium' },        // F02 Podium Row 1
  { yMin: 0.60, yMax: 0.90, tier: 'Podium' },        // F03 Podium Row 2 (below cornice)
  { yMin: 0.90, yMax: 1.14, tier: 'Main Tower' },    // F04
  { yMin: 1.14, yMax: 1.43, tier: 'Main Tower' },    // F05
  { yMin: 1.43, yMax: 1.70, tier: 'Main Tower' },    // F06
  { yMin: 1.70, yMax: 1.98, tier: 'Main Tower' },    // F07
  { yMin: 1.98, yMax: 2.27, tier: 'Main Tower' },    // F08
  { yMin: 2.27, yMax: 2.55, tier: 'Main Tower' },    // F09
  { yMin: 2.55, yMax: 2.83, tier: 'Main Tower' },    // F10
  { yMin: 2.83, yMax: 3.06, tier: 'Main Tower' },    // F11
  { yMin: 3.06, yMax: 3.34, tier: 'Main Tower' },    // F12
  { yMin: 3.34, yMax: 3.66, tier: 'Sky Colonnade' }, // F13 Terrace & NSE/BIFC lower level
  { yMin: 3.66, yMax: 3.93, tier: 'Sky Colonnade' }, // F14 Colonnade mid level
  { yMin: 3.93, yMax: 4.30, tier: 'Sky Colonnade' }, // F15 Colonnade top penthouse
];

function buildTowerFloors(): FloorData[] {
  const floors: FloorData[] = [];

  const deterministicStatus = (floor: number, unitIdx: number): UnitStatus => {
    if (floor === 1 || floor === 2) return unitIdx === 0 ? 'available' : 'reserved';
    if (floor === 15) return unitIdx < 2 ? 'available' : 'reserved';
    const hash = (floor * 7 + unitIdx * 3) % 10;
    if (hash <= 4) return 'available';
    if (hash <= 7) return 'reserved';
    return 'sold';
  };

  for (let f = 1; f <= 15; f++) {
    const { yMin, yMax, tier } = MEASURED_FLOOR_RANGES[f - 1];
    let ceilingClear = '3.95m';
    let totalAreaSqFt = 14200;
    let title = `Level ${String(f).padStart(2, '0')} · Curtain-Wall Tower`;
    let description =
      'Column-free Grade-A commercial floorplate framed by rhythmic travertine solar fins and floor-to-slab low-E glazing.';
    let boxCenter: [number, number, number];
    let boxSize: [number, number, number];

    if (tier === 'Podium') {
      ceilingClear = f === 1 ? '4.80m' : '4.20m';
      totalAreaSqFt = 16800;
      title =
        f === 1
          ? 'Level 01 · Grand Boulevard Lobby & Retail'
          : `Level 0${f} · Sandstone Podium Gallery`;
      description =
        f === 1
          ? 'Flagship double-height arrival frontage opening onto the covered drop-off bay and landscaped avenue promenade.'
          : 'High-visibility podium commerce floorplate overlooking the boulevard canopy with generous floor-to-soffit clearance.';
      boxCenter = [-0.155, (yMin + yMax) / 2, -0.09];
      boxSize = [5.02, yMax - yMin, 2.26];
    } else if (tier === 'Main Tower') {
      ceilingClear = '3.95m';
      totalAreaSqFt = 14200;
      title = `Level ${String(f).padStart(2, '0')} · Signature Office Floorplate`;
      boxCenter = [-0.155, (yMin + yMax) / 2, -0.16];
      boxSize = [5.00, yMax - yMin, 2.13];
    } else {
      ceilingClear = f === 15 ? '4.35m' : '4.10m';
      totalAreaSqFt = 11800;
      title =
        f === 13
          ? 'Level 13 · Landscaped Sky Terrace Suite'
          : f === 14
            ? 'Level 14 · Colonnade Executive Level'
            : 'Level 15 · Colonnade Crown Penthouse';
      description =
        'Recessed executive crown floor set behind the landscaped sky terrace and double-height architectural colonnade pillars.';
      boxCenter = [-0.155, (yMin + yMax) / 2, -0.19];
      boxSize = [4.98, yMax - yMin, 2.08];
    }

    const baseRatePerSqFt = 14800 + f * 450;

    const units: FloorUnit[] =
      f <= 3
        ? [
            {
              id: `u-${f}01`,
              unitNumber: `${f}01`,
              name: 'West Boulevard Anchor Wing',
              wing: 'WEST',
              facing: 'North-West Avenue',
              areaSqFt: 8400,
              carpetSqFt: 6880,
              priceCrores: Number(((8400 * baseRatePerSqFt) / 1e7).toFixed(2)),
              priceFormatted: `₹ ${((8400 * baseRatePerSqFt) / 1e7).toFixed(2)} Cr`,
              parkingBays: 8,
              status: deterministicStatus(f, 0),
              highlights: ['Direct Canopy Access', '6m Storefront Glazing', 'Dedicated MEP Riser'],
              svgRect: { x: 46, y: 44, w: 300, h: 332 },
            },
            {
              id: `u-${f}02`,
              unitNumber: `${f}02`,
              name: 'East Plaza Flagship Wing',
              wing: 'EAST',
              facing: 'North-East Plaza',
              areaSqFt: 8400,
              carpetSqFt: 6880,
              priceCrores: Number(((8400 * baseRatePerSqFt) / 1e7).toFixed(2)),
              priceFormatted: `₹ ${((8400 * baseRatePerSqFt) / 1e7).toFixed(2)} Cr`,
              parkingBays: 8,
              status: deterministicStatus(f, 1),
              highlights: ['Atrium Frontage', 'Private Reception Zone', 'Dual Freight Access'],
              svgRect: { x: 454, y: 44, w: 300, h: 332 },
            },
          ]
        : [
            {
              id: `u-${f}01`,
              unitNumber: `${f}01`,
              name: 'North-West Corner Suite',
              wing: 'NW',
              facing: 'West Boulevard & North',
              areaSqFt: f >= 14 ? 3100 : 3720,
              carpetSqFt: f >= 14 ? 2540 : 3050,
              priceCrores: Number(
                (((f >= 14 ? 3100 : 3720) * baseRatePerSqFt) / 1e7).toFixed(2)
              ),
              priceFormatted: `₹ ${(((f >= 14 ? 3100 : 3720) * baseRatePerSqFt) / 1e7).toFixed(2)} Cr`,
              parkingBays: 4,
              status: deterministicStatus(f, 0),
              highlights: ['Dual-Aspect Corner Glass', '10.8m Column-Free Bay', 'Executive Pantry Ready'],
              svgRect: { x: 46, y: 44, w: 330, h: 158 },
            },
            {
              id: `u-${f}02`,
              unitNumber: `${f}02`,
              name: 'North-East Avenue Suite',
              wing: 'NE',
              facing: 'North Boulevard & East',
              areaSqFt: f >= 14 ? 3050 : 3680,
              carpetSqFt: f >= 14 ? 2500 : 3015,
              priceCrores: Number(
                (((f >= 14 ? 3050 : 3680) * baseRatePerSqFt) / 1e7).toFixed(2)
              ),
              priceFormatted: `₹ ${(((f >= 14 ? 3050 : 3680) * baseRatePerSqFt) / 1e7).toFixed(2)} Cr`,
              parkingBays: 4,
              status: deterministicStatus(f, 1),
              highlights: ['Travertine Fin Shading', 'Morning Sun Exposure', 'Acoustic Curtain Wall'],
              svgRect: { x: 424, y: 44, w: 330, h: 158 },
            },
            {
              id: `u-${f}03`,
              unitNumber: `${f}03`,
              name: 'South-West Garden Bay',
              wing: 'SW',
              facing: 'West Sunset & Court',
              areaSqFt: f >= 14 ? 2850 : 3420,
              carpetSqFt: f >= 14 ? 2335 : 2805,
              priceCrores: Number(
                (((f >= 14 ? 2850 : 3420) * baseRatePerSqFt) / 1e7).toFixed(2)
              ),
              priceFormatted: `₹ ${(((f >= 14 ? 2850 : 3420) * baseRatePerSqFt) / 1e7).toFixed(2)} Cr`,
              parkingBays: 3,
              status: deterministicStatus(f, 2),
              highlights: ['Quiet Courtyard Sightline', 'Private Lift Access', 'Server & Pantry Provision'],
              svgRect: { x: 46, y: 218, w: 330, h: 158 },
            },
            {
              id: `u-${f}04`,
              unitNumber: `${f}04`,
              name: 'South-East Executive Wing',
              wing: 'SE',
              facing: 'East Masonry Wing & Court',
              areaSqFt: f >= 14 ? 2800 : 3380,
              carpetSqFt: f >= 14 ? 2295 : 2770,
              priceCrores: Number(
                (((f >= 14 ? 2800 : 3380) * baseRatePerSqFt) / 1e7).toFixed(2)
              ),
              priceFormatted: `₹ ${(((f >= 14 ? 2800 : 3380) * baseRatePerSqFt) / 1e7).toFixed(2)} Cr`,
              parkingBays: 3,
              status: deterministicStatus(f, 3),
              highlights: ['Punched Solar Windows', 'Low Thermal Gain', 'Flexible Boardroom Span'],
              svgRect: { x: 424, y: 218, w: 330, h: 158 },
            },
          ];

    floors.push({
      floorNumber: f,
      code: `F${String(f).padStart(2, '0')}`,
      title,
      tier,
      yMin: Number(yMin.toFixed(3)),
      yMax: Number(yMax.toFixed(3)),
      boxCenter,
      boxSize,
      ceilingClear,
      totalAreaSqFt,
      description,
      units,
    });
  }

  return floors;
}

export const TOWER_FLOORS: FloorData[] = buildTowerFloors();

export const ARCHITECTURAL_ZONES: ArchitecturalZone[] = [
  {
    id: 'roof-deck',
    level: 'SKY COLONNADE · FLOORS 13–15',
    shortTag: 'F13–15',
    name: 'Colonnade Sky Terrace & Penthouse Suites',
    areaSqFt: '11,800 sq ft / floor',
    orientation: '360° Urban Horizon',
    status: 'Reserved',
    materials: ['Architectural Pergola', 'Raised Pedestal Pavers', '85 kWp Solar Array'],
    description:
      'Three recessed sky-terrace and colonnade crown levels crowning the tower with executive boardrooms and landscaped decks.',
    presetId: 'rooftop',
    hotspotId: 'crown',
    sliceHeight: 4.30,
    defaultFloor: 14,
  },
  {
    id: 'upper-suite',
    level: 'UPPER TOWER · FLOORS 09–12',
    shortTag: 'F09–12',
    name: 'Upper Executive Curtain-Wall Plates',
    areaSqFt: '14,200 sq ft / floor',
    orientation: 'West Skyline Panorama',
    status: 'Available',
    materials: ['Unitized Double Glazing', 'Travertine Solar Fins', 'Exposed Concrete Core'],
    description:
      'High-elevation corporate suites offering panoramic boulevard sightlines, dedicated lift lobby, and acoustic curtain walling.',
    presetId: 'hero',
    hotspotId: 'pavilion',
    sliceHeight: 3.34,
    defaultFloor: 10,
  },
  {
    id: 'mid-rise',
    level: 'MID TOWER · FLOORS 04–08',
    shortTag: 'F04–08',
    name: 'Column-Free Grade-A Office Plates',
    areaSqFt: '14,200 sq ft / floor',
    orientation: 'Dual Aspect N/E',
    status: 'Available',
    materials: ['Travertine Solar Fins', 'Low-E Curtain Wall', 'Post-Tensioned Slab'],
    description:
      'Flexible commercial floorplates engineered with 10.8m column spans, raised access flooring zones, and deep passive shading fins.',
    presetId: 'facade',
    hotspotId: 'facade',
    sliceHeight: 2.27,
    defaultFloor: 6,
  },
  {
    id: 'ground-plinth',
    level: 'PODIUM · FLOORS 01–03',
    shortTag: 'F01–03',
    name: 'Three-Level Arrival Podium & Atrium',
    areaSqFt: '16,800 sq ft / floor',
    orientation: 'Boulevard Frontage',
    status: 'Flagship',
    materials: ['Flamed Granite Plinth', 'Structural Steel Canopy', 'Acoustic Louvers'],
    description:
      'Monumental three-story stone podium featuring concierge gallery, flagship anchor spaces, and shaded avenue drop-off plaza.',
    presetId: 'courtyard',
    hotspotId: 'plaza',
    sliceHeight: 0.90,
    defaultFloor: 2,
  },
];

export const MATERIAL_PALETTE: MaterialPaletteItem[] = [
  {
    id: 'travertine',
    code: 'M-01',
    name: 'Honed Sandstone Fins',
    origin: 'Natural Mineral Cladding',
    finish: 'Matte Sand-Blasted',
    application: 'Primary West & South Solar Piers',
    swatchStyle: 'linear-gradient(135deg, #D8C8B4 0%, #BEA88E 55%, #A68D70 100%)',
  },
  {
    id: 'glazing',
    code: 'M-02',
    name: 'Emerald-Tint Low-E Glass',
    origin: 'Unitized Triple Seal',
    finish: 'High-Clarity Specular',
    application: 'Full-Height Curtain Wall Bays',
    swatchStyle: 'linear-gradient(135deg, #32544F 0%, #1F3936 60%, #132523 100%)',
  },
  {
    id: 'basalt',
    code: 'M-03',
    name: 'Flamed Charcoal Basalt',
    origin: 'Dense Volcanic Stone',
    finish: 'Slip-Resistant Thermal',
    application: 'Arrival Forecourt & Apron Plinth',
    swatchStyle: 'linear-gradient(135deg, #3A3F45 0%, #24282D 55%, #16191D 100%)',
  },
  {
    id: 'brass',
    code: 'M-04',
    name: 'Brushed Architectural Brass',
    origin: 'Patina-Treated Alloy',
    finish: 'Directional Satin',
    application: 'Crown Signage & Lobby Reveals',
    swatchStyle: 'linear-gradient(135deg, #DFC28D 0%, #B5925B 55%, #846537 100%)',
  },
];

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    id: 'bifc-tower',
    year: '2026',
    title: 'BIFC Commercial & Financial Tower',
    location: 'Financial District · Sector 04',
    typology: '15-Story Grade-A Landmark',
    area: '214,000 sq ft',
    status: 'Live Digital Twin',
    summary:
      'Fifteen-story travertine-fin and unitized-glass financial headquarters captured in photorealistic 3D Gaussian Splatting for live floor-by-floor unit acquisition.',
    highlights: ['15 Interactive Levels', 'IGBC Platinum Target', '10.8m Column-Free Spans'],
  },
  {
    id: 'atelier-heights',
    year: '2025',
    title: 'Atelier Stone & Glass Commerce Park',
    location: 'Pune · Koregaon Ridge',
    typology: 'Corporate Campus',
    area: '210,000 sq ft',
    status: 'Delivered',
    summary:
      'Twin mid-rise corporate blocks linked by a shaded central landscape plaza, chilled-beam HVAC infrastructure, and rainwater recharge wells.',
    highlights: ['LEED Gold Certified', 'Unitized Facade System', 'Zero-Discharge Site'],
  },
  {
    id: 'veranda-house',
    year: '2024',
    title: 'The Veranda Business Annex',
    location: 'Bengaluru · Indiranagar',
    typology: 'Boutique Studio & HQ',
    area: '58,000 sq ft',
    status: 'Completed',
    summary:
      'Daylit commercial building pairing post-tensioned flat slabs with deep vertical fins and a landscaped ground-level boulevard apron.',
    highlights: ['7.2m Arrival Lobby', 'Natural Stack Cooling', 'As-Built 3D Audits'],
  },
];
