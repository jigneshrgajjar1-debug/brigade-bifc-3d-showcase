import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SparkRenderer, SplatMesh, dyno, isMobile } from '@sparkjsdev/spark';
import {
  ArrowDown,
  Building2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  EyeOff,
  Layers,
  MapPin,
  Minus,
  Pause,
  Play,
  Plus,
  Scissors,
  Sparkles,
  X,
  ZoomIn,
} from 'lucide-react';
import {
  BUILDING_HOTSPOTS,
  CAMERA_PRESETS,
  DEFAULT_MODEL_ALIGNMENT,
  DEFAULT_SPLAT_URL,
  MOBILE_PREVIEW_SPLAT_URL,
  STORY_CHAPTERS,
  TOWER_FLOORS,
  type BuildingHotspot,
  type CameraPreset,
} from '../data/projectData';

interface ProjectedPin {
  id: string;
  x: number;
  y: number;
  visible: boolean;
}

interface SplatStageProps {
  activePresetId: string;
  activeHotspotId: string | null;
  requestedSliceHeight: number | null;
  selectedFloorNumber: number | null;
  onSelectPreset: (presetId: string) => void;
  onSelectHotspot: (hotspotId: string | null) => void;
  onOpenFloorPlan: (floorNumber: number) => void;
  onClearRequestedSlice: () => void;
  onOpenInquiry: (topic?: string) => void;
}

export function SplatStage({
  activePresetId,
  activeHotspotId,
  requestedSliceHeight,
  selectedFloorNumber,
  onSelectPreset,
  onSelectHotspot,
  onOpenFloorPlan,
  onClearRequestedSlice,
  onOpenInquiry,
}: SplatStageProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const chapterRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [loadProgress, setLoadProgress] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isEnhancingMobile, setIsEnhancingMobile] = useState(false);
  const [enhancingProgress, setEnhancingProgress] = useState(0);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [mobileFloorsOpen, setMobileFloorsOpen] = useState(false);

  const [autoOrbit, setAutoOrbit] = useState(true);
  const [tourPlaying, setTourPlaying] = useState(false);
  const [showHotspots, setShowHotspots] = useState(true);
  const [floorSelectEnabled, setFloorSelectEnabled] = useState(true);
  const [sliceOpen, setSliceOpen] = useState(false);
  const [sliceHeight, setSliceHeight] = useState<number>(6.0);
  const [wheelZoom, setWheelZoom] = useState(false);

  const [hoveredFloorNumber, setHoveredFloorNumber] = useState<number | null>(null);
  const [hoverPointerPos, setHoverPointerPos] = useState<{ x: number; y: number } | null>(null);

  const [storyInteractiveMode, setStoryInteractiveMode] = useState(false);
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [projectedPins, setProjectedPins] = useState<Record<string, ProjectedPin>>({});

  const autoOrbitRef = useRef(autoOrbit);
  const tourPlayingRef = useRef(tourPlaying);
  const showHotspotsRef = useRef(showHotspots);
  const wheelZoomRef = useRef(wheelZoom);
  const sliceHeightRef = useRef(sliceHeight);
  const storyInteractiveModeRef = useRef(storyInteractiveMode);
  const activeHotspotIdRef = useRef(activeHotspotId);
  const floorSelectEnabledRef = useRef(floorSelectEnabled);
  const onOpenFloorPlanRef = useRef(onOpenFloorPlan);

  autoOrbitRef.current = autoOrbit;
  tourPlayingRef.current = tourPlaying;
  showHotspotsRef.current = showHotspots;
  wheelZoomRef.current = wheelZoom;
  sliceHeightRef.current = sliceHeight;
  storyInteractiveModeRef.current = storyInteractiveMode;
  activeHotspotIdRef.current = activeHotspotId;
  floorSelectEnabledRef.current = floorSelectEnabled;
  onOpenFloorPlanRef.current = onOpenFloorPlan;

  const sceneObjectsRef = useRef<{
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    splatMesh: SplatMesh | null;
    scanRing: THREE.Mesh;
    floorHighlightGroup: THREE.Group;
    sweepCutoff: ReturnType<typeof dyno.dynoFloat>;
    sweepBand: ReturnType<typeof dyno.dynoFloat>;
    scanGlow: ReturnType<typeof dyno.dynoFloat>;
    sweepLift: ReturnType<typeof dyno.dynoFloat>;
    sliceActive: ReturnType<typeof dyno.dynoBool>;
    hlMinY: ReturnType<typeof dyno.dynoFloat>;
    hlMaxY: ReturnType<typeof dyno.dynoFloat>;
    flyTo: (pos: THREE.Vector3, target: THREE.Vector3, fov?: number) => void;
    triggerSweep: () => void;
    nudgeZoom: (factor: number) => void;
  } | null>(null);

  const activeHotspot: BuildingHotspot | null = useMemo(
    () => BUILDING_HOTSPOTS.find((h) => h.id === activeHotspotId) ?? null,
    [activeHotspotId]
  );

  const highlightedFloorNumber = hoveredFloorNumber ?? selectedFloorNumber;
  const hoveredFloorData = useMemo(
    () => TOWER_FLOORS.find((f) => f.floorNumber === hoveredFloorNumber) ?? null,
    [hoveredFloorNumber]
  );

  // Sync 3D Floor Highlight Box + GPU Splat Facade Illumination when hovering/selecting any of the 15 floors
  useEffect(() => {
    const ctx = sceneObjectsRef.current;
    if (!ctx) return;

    const floor = TOWER_FLOORS.find((f) => f.floorNumber === highlightedFloorNumber);
    if (floor && floorSelectEnabled) {
      ctx.floorHighlightGroup.visible = true;
      ctx.floorHighlightGroup.position.set(...floor.boxCenter);
      ctx.floorHighlightGroup.scale.set(...floor.boxSize);
      ctx.hlMinY.value = floor.yMin;
      ctx.hlMaxY.value = floor.yMax;
    } else {
      ctx.floorHighlightGroup.visible = false;
      ctx.hlMinY.value = -10.0;
      ctx.hlMaxY.value = -10.0;
    }
    if (ctx.splatMesh && ctx.splatMesh.isInitialized) {
      ctx.splatMesh.updateVersion();
    }
  }, [highlightedFloorNumber, floorSelectEnabled]);

  // Sync OrbitControls wheel zoom toggle
  useEffect(() => {
    if (sceneObjectsRef.current) {
      sceneObjectsRef.current.controls.enableZoom = wheelZoom;
    }
  }, [wheelZoom]);

  // Apply externally requested slice height (from Floorplan Modal / Zone Explorer)
  useEffect(() => {
    if (requestedSliceHeight === null) return;
    setStoryInteractiveMode(true);
    setSliceHeight(requestedSliceHeight);
    if (requestedSliceHeight < 5.45) {
      setSliceOpen(true);
    }
    onClearRequestedSlice();
  }, [requestedSliceHeight, onClearRequestedSlice]);

  // Trigger camera transition whenever preset changes
  useEffect(() => {
    const ctx = sceneObjectsRef.current;
    if (!ctx) return;
    const preset = CAMERA_PRESETS.find((p) => p.id === activePresetId);
    if (!preset) return;
    ctx.flyTo(
      new THREE.Vector3(...preset.position),
      new THREE.Vector3(...preset.target),
      preset.fov
    );
  }, [activePresetId]);

  // Trigger camera transition when hotspot is focused
  useEffect(() => {
    const ctx = sceneObjectsRef.current;
    if (!ctx || !activeHotspotId) return;
    const hs = BUILDING_HOTSPOTS.find((h) => h.id === activeHotspotId);
    if (!hs) return;
    setStoryInteractiveMode(true);
    setAutoOrbit(false);
    setTourPlaying(false);
    ctx.flyTo(
      new THREE.Vector3(...hs.cameraPosition),
      new THREE.Vector3(...hs.cameraTarget),
      44
    );
  }, [activeHotspotId]);

  // Scroll-choreographed chapter observer
  useEffect(() => {
    if (storyInteractiveMode) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idxAttr = entry.target.getAttribute('data-chapter-index');
            if (idxAttr === null) continue;
            const idx = Number(idxAttr);
            setActiveChapterIdx(idx);
            const ch = STORY_CHAPTERS[idx];
            if (ch) {
              setTourPlaying(false);
              setAutoOrbit(idx === 0);
              onSelectPreset(ch.presetId);
              setSliceHeight(ch.sliceHeight);
            }
          }
        }
      },
      { threshold: 0.55 }
    );

    chapterRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [storyInteractiveMode, onSelectPreset]);

  // Update GPU elevation slice uniforms
  useEffect(() => {
    const ctx = sceneObjectsRef.current;
    if (!ctx || !ctx.splatMesh) return;
    const isSlicing = sliceHeight < 5.45;
    ctx.sliceActive.value = isSlicing;
    if (isSlicing) {
      ctx.sweepCutoff.value = sliceHeight;
      ctx.sweepBand.value = 0.08;
      ctx.scanGlow.value = 0.85;
      ctx.sweepLift.value = 0.0;
      ctx.scanRing.visible = true;
      ctx.scanRing.position.y = sliceHeight;
    } else {
      ctx.sweepCutoff.value = 250.0;
      ctx.sweepBand.value = 0.45;
      ctx.scanGlow.value = 0.0;
      ctx.sweepLift.value = 0.0;
      ctx.scanRing.visible = false;
    }
    ctx.splatMesh.updateVersion();
  }, [sliceHeight]);

  // Core Three.js + SparkRenderer initialization + 15-Floor Raycast Hit Volumes
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    setIsLoaded(false);
    setLoadProgress(0);
    setLoadError(null);

    const width = container.clientWidth || 1280;
    const height = container.clientHeight || 800;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#D5D1C9');

    const initialPreset = CAMERA_PRESETS[0];
    const camera = new THREE.PerspectiveCamera(
      initialPreset.fov ?? 45,
      width / height,
      0.05,
      400
    );
    camera.position.set(...initialPreset.position);

    const mobileDevice =
      isMobile() ||
      (window.matchMedia('(pointer: coarse)').matches && window.innerWidth <= 1024);

    const renderer = new THREE.WebGLRenderer({
      antialias: false,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, mobileDevice ? 1.5 : 2)
    );
    renderer.toneMapping = THREE.NoToneMapping;
    container.appendChild(renderer.domElement);

    const spark = new SparkRenderer(
      mobileDevice
        ? {
            renderer,
            sortRadial: true,
            blurAmount: 0.25,
            maxStdDev: Math.sqrt(5),
            maxPixelRadius: 192,
            minSortIntervalMs: 45,
            enableLod: true,
            lodSplatCount: 380_000,
            lodRenderScale: 1.75,
          }
        : {
            renderer,
            sortRadial: true,
            blurAmount: 0.22,
            maxStdDev: Math.sqrt(8),
          }
    );
    spark.renderOrder = 10;
    scene.add(spark);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...initialPreset.target);
    controls.enableDamping = true;
    controls.dampingFactor = 0.055;
    controls.enableZoom = wheelZoomRef.current;
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN,
    };
    controls.minDistance = 2.4;
    controls.maxDistance = 24;
    controls.maxPolarAngle = Math.PI * 0.495;
    controls.minPolarAngle = 0.14;
    controls.update();

    // 15 Invisible Raycast Hit Volumes matching exact building floors (F01..F15)
    const floorHitGroup = new THREE.Group();
    const hitGeo = new THREE.BoxGeometry(1, 1, 1);
    const hitMat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const floorHitMeshes: THREE.Mesh[] = [];
    for (const fl of TOWER_FLOORS) {
      const m = new THREE.Mesh(hitGeo, hitMat);
      m.position.set(...fl.boxCenter);
      m.scale.set(...fl.boxSize);
      m.userData.floorNumber = fl.floorNumber;
      m.renderOrder = -20;
      floorHitGroup.add(m);
      floorHitMeshes.push(m);
    }
    scene.add(floorHitGroup);

    // Visible 3D Architectural Selection Box (translucent gold volume + crisp edge outline)
    const floorHighlightGroup = new THREE.Group();
    floorHighlightGroup.visible = false;

    const hlBoxGeo = new THREE.BoxGeometry(1.01, 1.0, 1.01);
    const hlBoxMat = new THREE.MeshBasicMaterial({
      color: 0xd4b483,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const hlBoxMesh = new THREE.Mesh(hlBoxGeo, hlBoxMat);
    hlBoxMesh.renderOrder = 20;
    floorHighlightGroup.add(hlBoxMesh);

    const hlEdgesGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.015, 1.0, 1.015));
    const hlEdgesMat = new THREE.LineBasicMaterial({
      color: 0xf7dca3,
      transparent: true,
      opacity: 0.96,
      depthWrite: false,
    });
    const hlEdges = new THREE.LineSegments(hlEdgesGeo, hlEdgesMat);
    hlEdges.renderOrder = 21;
    floorHighlightGroup.add(hlEdges);

    scene.add(floorHighlightGroup);

    // Champagne-gold architectural scan ring for assembly & slice plane
    const scanGeo = new THREE.RingGeometry(3.45, 3.55, 96);
    scanGeo.rotateX(-Math.PI / 2);
    const scanMat = new THREE.MeshBasicMaterial({
      color: 0xd4b483,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const scanRing = new THREE.Mesh(scanGeo, scanMat);
    scanRing.renderOrder = 19;
    scanRing.visible = false;
    scene.add(scanRing);

    // GPU Dyno World Modifier Uniforms: Assembly Sweep + Section Slice + Floor Hover Glow
    const sweepCutoff = dyno.dynoFloat(-0.4);
    const sweepBand = dyno.dynoFloat(0.65);
    const scanGlow = dyno.dynoFloat(1.0);
    const sweepLift = dyno.dynoFloat(0.55);
    const sliceActive = dyno.dynoBool(false);
    const hlMinY = dyno.dynoFloat(-10.0);
    const hlMaxY = dyno.dynoFloat(-10.0);

    const worldModifier = dyno.dynoBlock(
      { gsplat: dyno.Gsplat },
      { gsplat: dyno.Gsplat },
      ({ gsplat }) => {
        if (!gsplat) throw new Error('No gsplat input');
        const split = dyno.splitGsplat(gsplat).outputs;
        const { x, y, z } = dyno.split(split.center).outputs;

        const xz = dyno.combine<'vec2', 'float'>({
          vectorType: 'vec2',
          x,
          y: z,
        });
        const distXZ = dyno.length(xz);
        const isOuter = dyno.greaterThan(distXZ, dyno.dynoConst('float', 14.0));
        const keepSky = dyno.and(sliceActive, isOuter);

        const edge0 = dyno.sub(sweepCutoff, sweepBand);
        const edge1 = dyno.add(sweepCutoff, sweepBand);
        const rawVis = dyno.sub(
          dyno.dynoConst('float', 1.0),
          dyno.smoothstep(edge0, edge1, y)
        );
        const vis = dyno.select(keepSky, dyno.dynoConst('float', 1.0), rawVis);

        const distFromCut = dyno.abs(dyno.sub(y, sweepCutoff));
        const rawRing = dyno.sub(
          dyno.dynoConst('float', 1.0),
          dyno.smoothstep(
            dyno.dynoConst('float', 0.0),
            dyno.dynoConst('float', 0.22),
            distFromCut
          )
        );
        const ringMix = dyno.select(
          keepSky,
          dyno.dynoConst('float', 0.0),
          dyno.mul(rawRing, scanGlow)
        );

        // Floor Hover / Selected Band Illumination on actual facade splats
        const isCoreTower = dyno.lessThan(distXZ, dyno.dynoConst('float', 4.3));
        const aboveMin = dyno.greaterThanEqual(y, hlMinY);
        const belowMax = dyno.lessThanEqual(y, hlMaxY);
        const inFloorBand = dyno.and(isCoreTower, dyno.and(aboveMin, belowMax));
        const floorTintMix = dyno.select(
          inFloorBand,
          dyno.dynoConst('float', 0.36),
          dyno.dynoConst('float', 0.0)
        );

        const oneMinusVis = dyno.sub(dyno.dynoConst('float', 1.0), vis);
        const liftedY = dyno.add(y, dyno.mul(oneMinusVis, sweepLift));
        const newCenter = dyno.combine<'vec3', 'float'>({
          vectorType: 'vec3',
          x,
          y: liftedY,
          z,
        });

        const scaleFactor = dyno.mix(
          dyno.dynoConst('float', 0.14),
          dyno.dynoConst('float', 1.0),
          vis
        );
        const newScales = dyno.mul(split.scales, scaleFactor);
        const newOpacity = dyno.mul(split.opacity, vis);
        const baseRgb = dyno.mix(
          split.rgb,
          dyno.dynoConst('vec3', [0.95, 0.78, 0.42]),
          floorTintMix
        );
        const newRgb = dyno.mix(
          baseRgb,
          dyno.dynoConst('vec3', [0.83, 0.71, 0.51]),
          ringMix
        );

        return {
          gsplat: dyno.combineGsplat({
            gsplat,
            center: newCenter,
            scales: newScales,
            opacity: newOpacity,
            rgb: newRgb,
          }),
        };
      }
    );

    let flightActive = false;
    let flightStart = 0;
    const flightDuration = 1350;
    const startPos = new THREE.Vector3();
    const endPos = new THREE.Vector3();
    const startTarget = new THREE.Vector3();
    const endTarget = new THREE.Vector3();
    let startFov = camera.fov;
    let endFov = camera.fov;

    const flyTo = (pos: THREE.Vector3, target: THREE.Vector3, fov?: number) => {
      flightActive = true;
      flightStart = performance.now();
      startPos.copy(camera.position);
      endPos.copy(pos);
      startTarget.copy(controls.target);
      endTarget.copy(target);
      startFov = camera.fov;
      endFov = fov ?? 45;
    };

    const nudgeZoom = (factor: number) => {
      flightActive = false;
      const offset = new THREE.Vector3().copy(camera.position).sub(controls.target);
      const nextLen = THREE.MathUtils.clamp(offset.length() * factor, 2.8, 22);
      offset.setLength(nextLen);
      camera.position.copy(controls.target).add(offset);
      controls.update();
    };

    let sweepAnimActive = false;
    let sweepAnimStart = 0;
    const sweepAnimDuration = 2400;
    let activeSplatMesh: SplatMesh | null = null;

    const triggerSweep = () => {
      setSliceHeight(6.0);
      sliceActive.value = false;
      sweepCutoff.value = -0.35;
      sweepBand.value = 0.65;
      scanGlow.value = 0.95;
      sweepLift.value = 0.52;
      scanRing.visible = true;
      scanRing.position.y = 0;
      sweepAnimActive = true;
      sweepAnimStart = performance.now();
      if (activeSplatMesh) activeSplatMesh.updateVersion();
    };

    const tourPoints = CAMERA_PRESETS.map((p) => new THREE.Vector3(...p.position));
    const tourTargets = CAMERA_PRESETS.map((p) => new THREE.Vector3(...p.target));
    const tourPosCurve = new THREE.CatmullRomCurve3(tourPoints, true, 'catmullrom', 0.5);
    const tourTargetCurve = new THREE.CatmullRomCurve3(tourTargets, true, 'catmullrom', 0.5);
    let tourProgress = 0;

    const handleUserInteract = () => {
      flightActive = false;
      setStoryInteractiveMode(true);
      if (autoOrbitRef.current) setAutoOrbit(false);
      if (tourPlayingRef.current) setTourPlaying(false);
    };
    controls.addEventListener('start', handleUserInteract);

    // 15-Floor Pointer Hover & Click Raycasting
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let pointerDownXY = { x: 0, y: 0 };
    let isPointerDragging = false;

    const pickFloorAtPointer = (ev: PointerEvent): number | null => {
      if (!floorSelectEnabledRef.current) return null;
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(floorHitMeshes, false);
      if (hits.length === 0) return null;
      return (hits[0].object.userData.floorNumber as number) ?? null;
    };

    const onPointerDown = (ev: PointerEvent) => {
      pointerDownXY = { x: ev.clientX, y: ev.clientY };
      isPointerDragging = false;
    };

    const onPointerMove = (ev: PointerEvent) => {
      if (ev.buttons > 0) {
        if (Math.hypot(ev.clientX - pointerDownXY.x, ev.clientY - pointerDownXY.y) > 5) {
          isPointerDragging = true;
          setHoveredFloorNumber(null);
          setHoverPointerPos(null);
          return;
        }
      }
      const floorNum = pickFloorAtPointer(ev);
      if (floorNum !== null) {
        const rect = renderer.domElement.getBoundingClientRect();
        setHoveredFloorNumber(floorNum);
        setHoverPointerPos({
          x: ev.clientX - rect.left,
          y: ev.clientY - rect.top,
        });
      } else {
        setHoveredFloorNumber(null);
        setHoverPointerPos(null);
      }
    };

    const onPointerLeave = () => {
      setHoveredFloorNumber(null);
      setHoverPointerPos(null);
    };

    const onPointerUp = (ev: PointerEvent) => {
      const moved = Math.hypot(ev.clientX - pointerDownXY.x, ev.clientY - pointerDownXY.y);
      if (isPointerDragging || moved > 6) return;
      const floorNum = pickFloorAtPointer(ev);
      if (floorNum !== null) {
        setStoryInteractiveMode(true);
        setAutoOrbit(false);
        setTourPlaying(false);
        onOpenFloorPlanRef.current(floorNum);
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    let disposed = false;
    let previewMesh: SplatMesh | null = null;
    let fullMesh: SplatMesh | null = null;

    const configureMeshAlignment = (mesh: SplatMesh, forceSh0: boolean) => {
      mesh.rotation.set(DEFAULT_MODEL_ALIGNMENT.rotationX, 0, 0);
      mesh.position.set(...DEFAULT_MODEL_ALIGNMENT.position);
      if (forceSh0) {
        mesh.maxSh = 0;
        mesh.splats?.setMaxSh(0);
      }
    };

    if (mobileDevice) {
      // Stage 1 (Mobile): Fast ~1.9 MB structural preview for immediate interactive touch orbit
      previewMesh = new SplatMesh({
        url: MOBILE_PREVIEW_SPLAT_URL,
        worldModifier,
        onProgress: (ev: ProgressEvent) => {
          if (ev.lengthComputable && ev.total > 0) {
            setLoadProgress(Math.min(99, Math.round((ev.loaded / ev.total) * 100)));
          }
        },
      });
      configureMeshAlignment(previewMesh, true);
      activeSplatMesh = previewMesh;
      scene.add(previewMesh);

      previewMesh.initialized
        .then(() => {
          if (disposed || !previewMesh) return;
          configureMeshAlignment(previewMesh, true);
          setLoadProgress(100);
          setIsLoaded(true);
          setIsEnhancingMobile(true);
          setEnhancingProgress(0);
          if (sceneObjectsRef.current) {
            sceneObjectsRef.current.splatMesh = previewMesh;
          }
          triggerSweep();

          // Stage 2 (Mobile): Background Web Worker stream for full LOD detail without blocking orbit
          fullMesh = new SplatMesh({
            url: DEFAULT_SPLAT_URL,
            lod: true,
            enableLod: true,
            lodScale: 1.15,
            worldModifier,
            onProgress: (ev: ProgressEvent) => {
              if (ev.lengthComputable && ev.total > 0) {
                setEnhancingProgress(
                  Math.min(99, Math.round((ev.loaded / ev.total) * 100))
                );
              }
            },
          });
          configureMeshAlignment(fullMesh, true);

          fullMesh.initialized
            .then(() => {
              if (disposed || !fullMesh) return;
              configureMeshAlignment(fullMesh, true);
              fullMesh.updateVersion();
              scene.add(fullMesh);
              if (previewMesh) {
                scene.remove(previewMesh);
                previewMesh.dispose();
                previewMesh = null;
              }
              activeSplatMesh = fullMesh;
              if (sceneObjectsRef.current) {
                sceneObjectsRef.current.splatMesh = fullMesh;
              }
              setEnhancingProgress(100);
              setIsEnhancingMobile(false);
            })
            .catch((err) => {
              if (disposed) return;
              console.warn('Mobile full LOD upgrade skipped; keeping preview:', err);
              setIsEnhancingMobile(false);
            });
        })
        .catch((err) => {
          if (disposed) return;
          console.error('Failed to load mobile splat preview:', err);
          setLoadError('Unable to initialize 3D architectural scene.');
        });
    } else {
      // Desktop / Laptop: Unchanged single-stage full-fidelity loading
      fullMesh = new SplatMesh({
        url: DEFAULT_SPLAT_URL,
        worldModifier,
        onProgress: (ev: ProgressEvent) => {
          if (ev.lengthComputable && ev.total > 0) {
            setLoadProgress(Math.min(99, Math.round((ev.loaded / ev.total) * 100)));
          }
        },
      });
      configureMeshAlignment(fullMesh, false);
      activeSplatMesh = fullMesh;
      scene.add(fullMesh);

      fullMesh.initialized
        .then(() => {
          if (disposed) return;
          setLoadProgress(100);
          setIsLoaded(true);
          triggerSweep();
        })
        .catch((err) => {
          if (disposed) return;
          console.error('Failed to load splat model:', err);
          setLoadError('Unable to initialize 3D architectural scene.');
        });
    }

    sceneObjectsRef.current = {
      camera,
      controls,
      splatMesh: activeSplatMesh,
      scanRing,
      floorHighlightGroup,
      sweepCutoff,
      sweepBand,
      scanGlow,
      sweepLift,
      sliceActive,
      hlMinY,
      hlMaxY,
      flyTo,
      triggerSweep,
      nudgeZoom,
    };

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 1280;
      const h = container.clientHeight || 800;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, mobileDevice ? 1.5 : 2)
      );
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    let animId = 0;
    let lastTime = performance.now();
    const tempVec = new THREE.Vector3();
    const offsetVec = new THREE.Vector3();
    const camDir = new THREE.Vector3();
    const toPoint = new THREE.Vector3();

    const animate = (now: number) => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (sweepAnimActive && activeSplatMesh) {
        const t = Math.min(1, (now - sweepAnimStart) / sweepAnimDuration);
        const eased = 1 - Math.pow(1 - t, 3);
        const currentY = -0.35 + eased * 6.5;
        sweepCutoff.value = currentY;
        scanGlow.value = Math.sin(t * Math.PI) * 0.95;
        sweepLift.value = (1 - eased) * 0.52;
        scanRing.position.y = Math.max(0.02, Math.min(5.1, currentY));
        scanRing.visible = t < 0.96;
        activeSplatMesh.updateVersion();

        if (t >= 1) {
          sweepAnimActive = false;
          const activeSlice = sliceHeightRef.current;
          sweepCutoff.value = activeSlice < 5.45 ? activeSlice : 250.0;
          scanGlow.value = activeSlice < 5.45 ? 0.85 : 0.0;
          sweepLift.value = 0.0;
          scanRing.visible = activeSlice < 5.45;
          activeSplatMesh.updateVersion();
        }
      }

      if (flightActive) {
        const t = Math.min(1, (now - flightStart) / flightDuration);
        const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        camera.position.lerpVectors(startPos, endPos, ease);
        controls.target.lerpVectors(startTarget, endTarget, ease);
        camera.fov = THREE.MathUtils.lerp(startFov, endFov, ease);
        camera.updateProjectionMatrix();
        if (t >= 1) flightActive = false;
      } else if (tourPlayingRef.current) {
        tourProgress = (tourProgress + dt * 0.04) % 1;
        tourPosCurve.getPointAt(tourProgress, camera.position);
        tourTargetCurve.getPointAt(tourProgress, controls.target);
      } else if (autoOrbitRef.current) {
        offsetVec.copy(camera.position).sub(controls.target);
        offsetVec.applyAxisAngle(THREE.Object3D.DEFAULT_UP, dt * 0.1);
        camera.position.copy(controls.target).add(offsetVec);
      }

      controls.update();
      renderer.render(scene, camera);

      const w = container.clientWidth || width;
      const h = container.clientHeight || height;

      if (showHotspotsRef.current) {
        camera.getWorldDirection(camDir);
        const nextPins: Record<string, ProjectedPin> = {};
        for (const hs of BUILDING_HOTSPOTS) {
          tempVec.set(...hs.worldPosition);
          toPoint.copy(tempVec).sub(camera.position);
          const isInFront = toPoint.dot(camDir) > 0.25;
          tempVec.project(camera);
          const x = (tempVec.x * 0.5 + 0.5) * w;
          const y = (-tempVec.y * 0.5 + 0.5) * h;
          const heroOverlayActive =
            !storyInteractiveModeRef.current && !activeHotspotIdRef.current;
          const overHeroText =
            heroOverlayActive && x < Math.min(480, w * 0.48) && y > h - 380;
          const inSafeBounds =
            isInFront &&
            tempVec.z < 1 &&
            x > 36 &&
            x < w - 88 &&
            y > 88 &&
            y < h - 104 &&
            !overHeroText;
          nextPins[hs.id] = { id: hs.id, x, y, visible: inSafeBounds };
        }
        setProjectedPins(nextPins);
      }
    };

    animId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      controls.removeEventListener('start', handleUserInteract);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      previewMesh?.dispose();
      fullMesh?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      sceneObjectsRef.current = null;
    };
  }, []);

  const handlePresetClick = useCallback(
    (preset: CameraPreset) => {
      setStoryInteractiveMode(true);
      setTourPlaying(false);
      setAutoOrbit(false);
      onSelectHotspot(null);
      onSelectPreset(preset.id);
    },
    [onSelectHotspot, onSelectPreset]
  );

  const cycleHotspot = (dir: -1 | 1) => {
    const idx = BUILDING_HOTSPOTS.findIndex((h) => h.id === activeHotspotId);
    const nextIdx =
      idx === -1
        ? 0
        : (idx + dir + BUILDING_HOTSPOTS.length) % BUILDING_HOTSPOTS.length;
    onSelectHotspot(BUILDING_HOTSPOTS[nextIdx].id);
  };

  return (
    <section id="viewer" className="relative bg-[#0E1115]">
      {/* Sticky Full-Bleed 100vh Interactive 3D Viewport */}
      <div className="sticky top-0 h-screen min-h-[680px] w-full overflow-hidden">
        <div
          ref={mountRef}
          className={`h-full w-full ${
            hoveredFloorNumber !== null
              ? 'cursor-pointer'
              : 'cursor-grab active:cursor-grabbing'
          }`}
        />

        {/* Subtle Luxury Edge Scrims */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-[#0E1115]/55 via-[#0E1115]/15 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-[#0E1115]/78 via-[#0E1115]/28 to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-[#0E1115]/48 via-[#0E1115]/12 to-transparent" />

        {/* Live Floating Cursor Tooltip on Floor Hover */}
        {isLoaded && hoveredFloorData && hoverPointerPos && (
          <div
            style={{
              transform: `translate3d(${Math.min(
                hoverPointerPos.x + 22,
                (mountRef.current?.clientWidth ?? 1200) - 250
              )}px, ${Math.max(92, hoverPointerPos.y - 38)}px, 0)`,
            }}
            className="pointer-events-none absolute top-0 left-0 z-30 w-60 rounded-2xl border border-[#D4B483]/50 bg-[#0E1115]/92 p-3.5 text-white shadow-2xl backdrop-blur-xl transition-transform duration-75"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-semibold tracking-[0.18em] text-[#D4B483] uppercase">
                {hoveredFloorData.code} · {hoveredFloorData.tier}
              </span>
              <span className="font-mono text-[10px] text-emerald-400">
                {hoveredFloorData.units.filter((u) => u.status === 'available').length} Open
              </span>
            </div>
            <div className="mt-1 font-serif text-base text-white">
              {hoveredFloorData.title}
            </div>
            <div className="mt-1.5 flex items-center justify-between border-t border-white/10 pt-2 font-mono text-[10px] text-white/75">
              <span>{hoveredFloorData.totalAreaSqFt.toLocaleString()} sq ft</span>
              <span className="text-[#E5C896]">Click for Floor Plan →</span>
            </div>
          </div>
        )}

        {/* Slim Right-Side 15-Floor Stack Selector Rail (15 -> 01) */}
        {isLoaded && !activeHotspot && (
          <div className="absolute top-1/2 right-4 z-25 hidden -translate-y-1/2 flex-col items-center gap-0.5 rounded-full border border-white/15 bg-[#0E1115]/78 px-1.5 py-2.5 text-white shadow-2xl backdrop-blur-2xl md:flex">
            <span className="mb-1 font-mono text-[9px] tracking-widest text-[#D4B483] uppercase">
              15F
            </span>
            {[...TOWER_FLOORS].reverse().map((fl) => {
              const isHighlighted = highlightedFloorNumber === fl.floorNumber;
              const openUnits = fl.units.filter((u) => u.status === 'available').length;
              return (
                <button
                  key={fl.floorNumber}
                  type="button"
                  onMouseEnter={() => {
                    setFloorSelectEnabled(true);
                    setHoveredFloorNumber(fl.floorNumber);
                    setHoverPointerPos(null);
                  }}
                  onMouseLeave={() => setHoveredFloorNumber(null)}
                  onClick={() => {
                    setStoryInteractiveMode(true);
                    setAutoOrbit(false);
                    setTourPlaying(false);
                    onOpenFloorPlan(fl.floorNumber);
                  }}
                  className={`flex h-6 w-10 items-center justify-between rounded-full px-2 font-mono text-[10px] transition-all cursor-pointer ${
                    isHighlighted
                      ? 'bg-[#D4B483] font-semibold text-[#0E1115] scale-105'
                      : 'text-white/75 hover:bg-white/12 hover:text-white'
                  }`}
                >
                  <span>{String(fl.floorNumber).padStart(2, '0')}</span>
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isHighlighted
                        ? 'bg-[#0E1115]'
                        : openUnits > 0
                          ? 'bg-emerald-400'
                          : 'bg-amber-400'
                    }`}
                  />
                </button>
              );
            })}

            {/* Custom Luxury Tooltip Left of 15F Rail when hovering rail */}
            {hoveredFloorData && !hoverPointerPos && (
              <div className="pointer-events-none absolute top-1/2 right-16 w-60 -translate-y-1/2 rounded-2xl border border-[#D4B483]/50 bg-[#0E1115]/92 p-3.5 text-white shadow-2xl backdrop-blur-xl">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-semibold tracking-[0.18em] text-[#D4B483] uppercase">
                    {hoveredFloorData.code} · {hoveredFloorData.tier}
                  </span>
                  <span className="font-mono text-[10px] text-emerald-400">
                    {hoveredFloorData.units.filter((u) => u.status === 'available').length} Open
                  </span>
                </div>
                <div className="mt-1 font-serif text-base text-white">
                  {hoveredFloorData.title}
                </div>
                <div className="mt-1.5 flex items-center justify-between border-t border-white/10 pt-2 font-mono text-[10px] text-white/75">
                  <span>{hoveredFloorData.totalAreaSqFt.toLocaleString()} sq ft</span>
                  <span className="text-[#E5C896]">Click for Floor Plan →</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Projected Luxury 3D Architectural Pins */}
        {isLoaded &&
          showHotspots &&
          BUILDING_HOTSPOTS.map((hs) => {
            const pin = projectedPins[hs.id];
            if (!pin || !pin.visible) return null;
            const isSelected = activeHotspotId === hs.id;
            return (
              <button
                key={hs.id}
                type="button"
                onClick={() => onSelectHotspot(isSelected ? null : hs.id)}
                style={{
                  transform: `translate3d(${pin.x}px, ${pin.y}px, 0) translate(-50%, -50%)`,
                }}
                className="group absolute top-0 left-0 z-20 flex items-center gap-2 cursor-pointer"
                aria-label={`Inspect ${hs.title}`}
              >
                <span className="relative flex h-7 w-7 items-center justify-center">
                  <span
                    className={`hotspot-pulse absolute inset-0 rounded-full ${
                      isSelected ? 'bg-[#D4B483]/60' : 'bg-white/55'
                    }`}
                  />
                  <span
                    className={`relative flex h-6 w-6 items-center justify-center rounded-full border font-mono text-[10px] font-medium shadow-lg transition-all duration-200 group-hover:scale-110 ${
                      isSelected
                        ? 'border-[#E5C896] bg-[#B5925B] text-white scale-115'
                        : 'border-white/60 bg-[#0E1115]/80 text-white backdrop-blur-md group-hover:border-[#D4B483]'
                    }`}
                  >
                    {hs.code}
                  </span>
                </span>
                <span
                  className={`rounded-full border px-3 py-1 text-[11px] font-medium tracking-wide shadow-lg backdrop-blur-xl transition-all duration-200 ${
                    isSelected
                      ? 'border-[#D4B483]/60 bg-[#0E1115]/92 text-white opacity-100 translate-x-0'
                      : 'pointer-events-none border-white/20 bg-[#0E1115]/82 text-white/95 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0'
                  }`}
                >
                  {hs.title}
                </span>
              </button>
            );
          })}

        {/* Hero Editorial Typography */}
        {!activeHotspot && (
          <div className="pointer-events-none absolute bottom-24 left-6 z-20 max-w-md sm:left-12">
            {storyInteractiveMode ? (
              <div className="pointer-events-auto inline-flex items-center gap-3 rounded-full border border-white/20 bg-[#0E1115]/78 px-4 py-2 text-xs text-white/90 backdrop-blur-xl">
                <span className="h-2 w-2 rounded-full bg-[#D4B483]" />
                <span>Hover any floor to inspect · Click to view floor plan</span>
                <button
                  type="button"
                  onClick={() => {
                    setStoryInteractiveMode(false);
                    setSliceHeight(6.0);
                    setSliceOpen(false);
                    onSelectPreset('hero');
                  }}
                  className="ml-1 font-medium text-[#D4B483] underline underline-offset-4 hover:text-white cursor-pointer"
                >
                  Reset
                </button>
              </div>
            ) : (
              <div>
                <div className="flex items-center gap-3 font-mono text-[10px] tracking-[0.26em] text-[#D4B483] uppercase">
                  <span>{STORY_CHAPTERS[activeChapterIdx]?.index ?? '01'} / 04</span>
                  <span className="h-px w-8 bg-[#D4B483]/50" />
                  <span>{STORY_CHAPTERS[activeChapterIdx]?.eyebrow}</span>
                </div>
                <h1 className="mt-3 font-serif text-4xl leading-[1.03] font-normal tracking-tight text-white drop-shadow-sm sm:text-6xl">
                  {STORY_CHAPTERS[activeChapterIdx]?.title}{' '}
                  <span className="italic text-[#E5C896]">
                    {STORY_CHAPTERS[activeChapterIdx]?.emphasis}
                  </span>
                </h1>
                <p className="mt-3.5 max-w-md text-sm leading-relaxed text-white/84">
                  {STORY_CHAPTERS[activeChapterIdx]?.body}
                </p>

                <div className="pointer-events-auto mt-5 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenFloorPlan(9)}
                    className="inline-flex items-center gap-2 rounded-full bg-[#D4B483] px-5 py-2.5 text-xs font-semibold tracking-wide text-[#0E1115] shadow-lg transition hover:bg-white cursor-pointer"
                  >
                    <Building2 className="h-3.5 w-3.5" />
                    <span>Explore 15 Floor Plans</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStoryInteractiveMode(true);
                      setAutoOrbit(false);
                      setTourPlaying(true);
                    }}
                    className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-medium tracking-wide text-white backdrop-blur-md transition hover:bg-white/20 cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>Guided Flythrough</span>
                  </button>
                  <a
                    href="#spaces"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/25 px-4 py-2.5 text-xs font-medium text-white/90 backdrop-blur-md transition hover:bg-white/15"
                  >
                    <span>Specs</span>
                    <ArrowDown className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Active Hotspot Architectural Specification Panel */}
        {activeHotspot && (
          <div className="absolute top-24 right-6 z-25 w-[calc(100%-3rem)] max-w-sm rounded-2xl border border-white/15 bg-[#0E1115]/88 p-5 text-white shadow-2xl backdrop-blur-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-[#D4B483] uppercase">
                  <span>{activeHotspot.code}</span>
                  <span>·</span>
                  <span>{activeHotspot.category}</span>
                </div>
                <h3 className="mt-1.5 font-serif text-2xl font-normal text-white">
                  {activeHotspot.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onSelectHotspot(null)}
                className="rounded-full border border-white/15 p-1.5 text-white/70 transition hover:border-white/40 hover:text-white cursor-pointer"
                aria-label="Close hotspot details"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-white/75">
              {activeHotspot.summary}
            </p>

            <div className="mt-4 grid grid-cols-3 gap-2 border-y border-white/10 py-3">
              {activeHotspot.specs.map((sp) => (
                <div key={sp.label}>
                  <div className="font-mono text-[9px] tracking-wider text-white/50 uppercase">
                    {sp.label}
                  </div>
                  <div className="mt-0.5 text-xs font-medium text-[#E5C896]">
                    {sp.value}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => cycleHotspot(-1)}
                  className="rounded-full border border-white/15 p-1.5 text-white/75 transition hover:border-white/40 hover:text-white cursor-pointer"
                  aria-label="Previous feature"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => cycleHotspot(1)}
                  className="rounded-full border border-white/15 p-1.5 text-white/75 transition hover:border-white/40 hover:text-white cursor-pointer"
                  aria-label="Next feature"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => onOpenInquiry(activeHotspot.title)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#D4B483] px-4 py-2 text-xs font-semibold text-[#0E1115] transition hover:bg-white cursor-pointer"
              >
                <MapPin className="h-3 w-3" />
                <span>Inquire Zone</span>
              </button>
            </div>
          </div>
        )}

        {/* Section Slice Popover */}
        {sliceOpen && (
          <div className="absolute bottom-22 left-1/2 z-25 w-72 -translate-x-1/2 rounded-2xl border border-white/15 bg-[#0E1115]/90 p-4 text-white shadow-2xl backdrop-blur-2xl">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] tracking-[0.18em] text-white/70 uppercase">
                Architectural Section
              </span>
              <span className="font-mono text-xs font-medium text-[#D4B483]">
                {sliceHeight >= 5.5 ? 'FULL TOWER' : `CUT +${sliceHeight.toFixed(2)}m`}
              </span>
            </div>
            <input
              type="range"
              min={0.35}
              max={6.0}
              step={0.05}
              value={sliceHeight}
              onChange={(e) => {
                setStoryInteractiveMode(true);
                setSliceHeight(parseFloat(e.target.value));
              }}
              className="mt-3 w-full accent-[#D4B483] cursor-pointer"
            />
            <div className="mt-2 flex justify-between font-mono text-[10px] text-white/60">
              <button
                type="button"
                onClick={() => {
                  setStoryInteractiveMode(true);
                  setSliceHeight(0.9);
                }}
                className="hover:text-[#D4B483] cursor-pointer"
              >
                Podium
              </button>
              <button
                type="button"
                onClick={() => {
                  setStoryInteractiveMode(true);
                  setSliceHeight(2.15);
                }}
                className="hover:text-[#D4B483] cursor-pointer"
              >
                Mid-Tower
              </button>
              <button
                type="button"
                onClick={() => {
                  setStoryInteractiveMode(true);
                  setSliceHeight(3.42);
                }}
                className="hover:text-[#D4B483] cursor-pointer"
              >
                Crown
              </button>
              <button
                type="button"
                onClick={() => setSliceHeight(6.0)}
                className="hover:text-[#D4B483] cursor-pointer"
              >
                Full
              </button>
            </div>
          </div>
        )}

        {/* Non-Blocking Mobile Stage-2 Progressive Detail Badge */}
        {isLoaded && isEnhancingMobile && (
          <div className="pointer-events-none absolute top-20 left-1/2 z-25 -translate-x-1/2">
            <div className="flex items-center gap-2.5 rounded-full border border-white/15 bg-[#0E1115]/80 px-3.5 py-1.5 text-[11px] text-white shadow-lg backdrop-blur-xl">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#D4B483]" />
              <span className="font-mono text-[10px] tracking-wider uppercase text-white/85">
                Refining 3D Detail · {enhancingProgress}%
              </span>
            </div>
          </div>
        )}

        {/* Mobile Quick 15-Floor Strip (visible on <md screens where side rail is hidden) */}
        {isLoaded && mobileFloorsOpen && (
          <div className="absolute right-4 bottom-22 left-4 z-25 rounded-2xl border border-white/15 bg-[#0E1115]/92 p-3 text-white shadow-2xl backdrop-blur-2xl md:hidden">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono text-[10px] tracking-[0.18em] text-[#D4B483] uppercase">
                Select Floor (01–15)
              </span>
              <button
                type="button"
                onClick={() => setMobileFloorsOpen(false)}
                className="rounded-full p-1 text-white/70 hover:text-white cursor-pointer"
                aria-label="Close floor picker"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {[...TOWER_FLOORS].reverse().map((fl) => {
                const openUnits = fl.units.filter((u) => u.status === 'available').length;
                return (
                  <button
                    key={fl.floorNumber}
                    type="button"
                    onClick={() => {
                      setMobileFloorsOpen(false);
                      setStoryInteractiveMode(true);
                      setAutoOrbit(false);
                      setTourPlaying(false);
                      onOpenFloorPlan(fl.floorNumber);
                    }}
                    className="flex shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3 py-1.5 font-mono text-[11px] text-white hover:border-[#D4B483] cursor-pointer"
                  >
                    <span>{fl.code}</span>
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        openUnits > 0 ? 'bg-emerald-400' : 'bg-amber-400'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Unified Luxury Floating Obsidian Glass Dock */}
        <div className="absolute right-4 bottom-5 left-4 z-25 flex justify-center">
          <div className="flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-white/15 bg-[#0E1115]/84 p-1.5 text-white shadow-2xl backdrop-blur-2xl">
            <div className="flex items-center gap-0.5">
              {CAMERA_PRESETS.map((preset) => {
                const active =
                  activePresetId === preset.id && !activeHotspotId && !tourPlaying;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handlePresetClick(preset)}
                    title={preset.subtitle}
                    className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-medium tracking-wide transition cursor-pointer ${
                      active
                        ? 'bg-white text-[#0E1115] shadow-sm'
                        : 'text-white/75 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <span className="mr-1 font-mono text-[9px] opacity-60">{preset.code}</span>
                    {preset.label}
                  </button>
                );
              })}
            </div>

            <div className="mx-1 h-5 w-px shrink-0 bg-white/15" />

            <div className="flex items-center gap-1 pr-0.5">
              <button
                type="button"
                onClick={() => setMobileFloorsOpen((v) => !v)}
                title="Select Building Floor (01–15)"
                className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#D4B483] px-2.5 py-1.5 font-mono text-[10px] font-semibold text-[#0E1115] md:hidden cursor-pointer"
              >
                <Building2 className="h-3 w-3" />
                <span>15F</span>
              </button>

              <button
                type="button"
                onClick={() => setFloorSelectEnabled((v) => !v)}
                title="Toggle 3D Floor Hover Highlight & Selection"
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-medium transition cursor-pointer ${
                  floorSelectEnabled
                    ? 'bg-[#D4B483] text-[#0E1115]'
                    : 'text-white/75 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                <span className="hidden md:inline">Floors</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setStoryInteractiveMode(true);
                  const next = !tourPlaying;
                  setTourPlaying(next);
                  if (next) setAutoOrbit(false);
                }}
                title="Cinematic Flythrough"
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-medium transition cursor-pointer ${
                  tourPlaying
                    ? 'bg-[#D4B483] text-[#0E1115]'
                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                {tourPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                <span className="hidden lg:inline">Tour</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const next = !autoOrbit;
                  setAutoOrbit(next);
                  if (next) setTourPlaying(false);
                }}
                title="Gentle Orbit"
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-medium transition cursor-pointer ${
                  autoOrbit
                    ? 'bg-white/20 text-[#E5C896]'
                    : 'text-white/75 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Compass className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => sceneObjectsRef.current?.triggerSweep()}
                title="Replay Architectural Light Reveal"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-medium text-white/80 transition hover:bg-white/10 hover:text-[#E5C896] cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setSliceOpen((v) => !v)}
                title="Horizontal Section Cut"
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-medium transition cursor-pointer ${
                  sliceOpen || sliceHeight < 5.45
                    ? 'bg-[#D4B483] text-[#0E1115]'
                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Scissors className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setShowHotspots((v) => !v)}
                title="Toggle Architectural Pins"
                className={`inline-flex shrink-0 items-center rounded-full p-1.5 transition cursor-pointer ${
                  showHotspots
                    ? 'text-[#E5C896] hover:bg-white/10'
                    : 'text-white/45 hover:bg-white/10 hover:text-white'
                }`}
              >
                {showHotspots ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              </button>

              <div className="hidden items-center gap-0.5 border-l border-white/15 pl-1.5 sm:flex">
                <button
                  type="button"
                  onClick={() => sceneObjectsRef.current?.nudgeZoom(0.84)}
                  title="Zoom In"
                  className="rounded-full p-1.5 text-white/75 transition hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <Plus className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => sceneObjectsRef.current?.nudgeZoom(1.18)}
                  title="Zoom Out"
                  className="rounded-full p-1.5 text-white/75 transition hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <Minus className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => setWheelZoom((v) => !v)}
                  title={
                    wheelZoom
                      ? 'Scroll-wheel zoom active (click to unlock page scroll)'
                      : 'Enable scroll-wheel zoom inside 3D view'
                  }
                  className={`rounded-full p-1.5 transition cursor-pointer ${
                    wheelZoom
                      ? 'bg-[#D4B483] text-[#0E1115]'
                      : 'text-white/60 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <ZoomIn className="h-3 w-3" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Minimalist Luxury Loading Veil */}
        {!isLoaded && !loadError && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#0E1115] text-[#F6F3EC]">
            <div className="text-center">
              <div className="font-mono text-[10px] tracking-[0.34em] text-[#D4B483] uppercase">
                BRIGADE BIFC · 15 STORIES
              </div>
              <h2 className="mt-3 font-serif text-3xl font-normal italic text-white">
                Preparing 3D Architectural Experience
              </h2>
              <div className="mx-auto mt-6 h-px w-56 overflow-hidden bg-white/15">
                <div
                  className="h-full bg-[#D4B483] transition-all duration-200"
                  style={{ width: `${Math.max(10, loadProgress)}%` }}
                />
              </div>
              <p className="mt-2.5 font-mono text-[10px] tracking-widest text-white/50">
                {loadProgress}%
              </p>
            </div>
          </div>
        )}

        {loadError && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#0E1115]/95 p-6 text-center text-white">
            <p className="font-serif text-xl">{loadError}</p>
          </div>
        )}
      </div>

      {/* Scroll-Choreographed Story Triggers */}
      {!storyInteractiveMode && (
        <div className="pointer-events-none relative z-10 -mt-[40vh] pb-16">
          {STORY_CHAPTERS.map((ch, idx) => (
            <div
              key={ch.id}
              ref={(el) => {
                chapterRefs.current[idx] = el;
              }}
              data-chapter-index={idx}
              className="flex min-h-[56vh] items-center px-6 sm:px-12"
            >
              {idx > 0 && (
                <div className="hidden max-w-xs rounded-2xl border border-white/12 bg-[#0E1115]/55 p-4 text-white/90 backdrop-blur-xl lg:block">
                  <div className="font-mono text-[9px] tracking-[0.22em] text-[#D4B483] uppercase">
                    {ch.index} · {ch.metricLabel}
                  </div>
                  <div className="mt-1 font-serif text-xl text-white">
                    {ch.metricValue}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
