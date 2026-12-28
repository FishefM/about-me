import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiShuffle, FiRotateCcw, FiCheck } from 'react-icons/fi';
import { TbRotate3D } from 'react-icons/tb';
import TechIcon from './TechIcon';
import { technicalSkills } from '../data/skills';

type Axis = 'x' | 'y' | 'z';
type Dir = 1 | -1;
type FaceKey = 'front' | 'right' | 'top' | 'left' | 'bottom' | 'back';
type Vec3 = [number, number, number];
type Mat3 = [Vec3, Vec3, Vec3];

interface FaceSpec {
  key: FaceKey;
  skill: string;
  shortLabel: string;
  normal: Vec3;
  bg: string;
  border: string;
  iconColor: string;
  dotColor: string;
  viewX: number;
  viewY: number;
  faceTransform: (half: number) => string;
}

const FACES: FaceSpec[] = [
  {
    key: 'front',
    skill: technicalSkills[0] ?? 'React / Next.js',
    shortLabel: 'React / Next',
    normal: [0, 0, 1],
    bg: 'bg-sky-500/90 dark:bg-sky-500/85',
    border: 'border-sky-300/60',
    iconColor: 'text-white',
    dotColor: 'bg-sky-400',
    viewX: -18,
    viewY: -22,
    faceTransform: (h) => `translateZ(${h}px)`,
  },
  {
    key: 'right',
    skill: technicalSkills[1] ?? 'TypeScript',
    shortLabel: 'TypeScript',
    normal: [1, 0, 0],
    bg: 'bg-blue-600/90 dark:bg-blue-600/85',
    border: 'border-blue-300/60',
    iconColor: 'text-white',
    dotColor: 'bg-blue-500',
    viewX: -18,
    viewY: -112,
    faceTransform: (h) => `rotateY(90deg) translateZ(${h}px)`,
  },
  {
    key: 'top',
    skill: technicalSkills[2] ?? 'Expo',
    shortLabel: 'Expo',
    normal: [0, -1, 0],
    bg: 'bg-zinc-100 dark:bg-zinc-200',
    border: 'border-white',
    iconColor: 'text-zinc-900',
    dotColor: 'bg-zinc-300',
    viewX: -68,
    viewY: -22,
    faceTransform: (h) => `rotateX(90deg) translateZ(${h}px)`,
  },
  {
    key: 'left',
    skill: technicalSkills[3] ?? 'React Native',
    shortLabel: 'React Native',
    normal: [-1, 0, 0],
    bg: 'bg-violet-600/95 dark:bg-violet-600/90',
    border: 'border-violet-300/60',
    iconColor: 'text-white',
    dotColor: 'bg-violet-500',
    viewX: -18,
    viewY: 68,
    faceTransform: (h) => `rotateY(-90deg) translateZ(${h}px)`,
  },
  {
    key: 'bottom',
    skill: technicalSkills[4] ?? 'Kotlin',
    shortLabel: 'Kotlin',
    normal: [0, 1, 0],
    bg: 'bg-gradient-to-br from-fuchsia-600 to-orange-500',
    border: 'border-orange-300/60',
    iconColor: 'text-white',
    dotColor: 'bg-fuchsia-500',
    viewX: 62,
    viewY: -22,
    faceTransform: (h) => `rotateX(-90deg) translateZ(${h}px)`,
  },
  {
    key: 'back',
    skill: technicalSkills[5] ?? 'Supabase',
    shortLabel: 'Supabase',
    normal: [0, 0, -1],
    bg: 'bg-emerald-500/90 dark:bg-emerald-500/85',
    border: 'border-emerald-300/60',
    iconColor: 'text-zinc-950',
    dotColor: 'bg-emerald-400',
    viewX: -18,
    viewY: 158,
    faceTransform: (h) => `rotateY(180deg) translateZ(${h}px)`,
  },
];

const FACE_BY_KEY: Record<FaceKey, FaceSpec> = FACES.reduce(
  (acc, f) => {
    acc[f.key] = f;
    return acc;
  },
  {} as Record<FaceKey, FaceSpec>
);

const IDENTITY: Mat3 = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
];

function rotMat90(axis: Axis, dir: Dir): Mat3 {
  const s = dir;
  if (axis === 'x') {
    return [
      [1, 0, 0],
      [0, 0, -s],
      [0, s, 0],
    ];
  }
  if (axis === 'y') {
    return [
      [0, 0, s],
      [0, 1, 0],
      [-s, 0, 0],
    ];
  }
  return [
    [0, -s, 0],
    [s, 0, 0],
    [0, 0, 1],
  ];
}

function mulMat3(a: Mat3, b: Mat3): Mat3 {
  const out: Mat3 = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      out[r][c] = a[r][0] * b[0][c] + a[r][1] * b[1][c] + a[r][2] * b[2][c];
    }
  }
  return out;
}

function mulMat3Vec(m: Mat3, v: Vec3): Vec3 {
  return [
    m[0][0] * v[0] + m[0][1] * v[1] + m[0][2] * v[2],
    m[1][0] * v[0] + m[1][1] * v[1] + m[1][2] * v[2],
    m[2][0] * v[0] + m[2][1] * v[1] + m[2][2] * v[2],
  ];
}

function cross(a: Vec3, b: Vec3): Vec3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function mat3ToCssMatrix3d(m: Mat3): string {
  return `matrix3d(${m[0][0]},${m[1][0]},${m[2][0]},0,${m[0][1]},${m[1][1]},${m[2][1]},0,${m[0][2]},${m[1][2]},${m[2][2]},0,0,0,0,1)`;
}

function projectToScreen(v: Vec3, viewXDeg: number, viewYDeg: number): [number, number] {
  const rx = (viewXDeg * Math.PI) / 180;
  const ry = (viewYDeg * Math.PI) / 180;
  const cosY = Math.cos(ry);
  const sinY = Math.sin(ry);
  const cosX = Math.cos(rx);
  const sinX = Math.sin(rx);

  const x1 = v[0] * cosY + v[2] * sinY;
  const y1 = v[1];
  const z1 = -v[0] * sinY + v[2] * cosY;

  const x2 = x1;
  const y2 = y1 * cosX - z1 * sinX;
  return [x2, y2];
}

interface Cubie {
  id: number;
  pos: Vec3;
  rot: Mat3;
  stickers: Partial<Record<FaceKey, FaceKey>>;
}

interface Move {
  axis: Axis;
  layer: -1 | 0 | 1;
  dir: Dir;
  durationMs?: number;
}

function createSolvedCubies(): Cubie[] {
  const list: Cubie[] = [];
  let id = 0;
  for (let x = -1; x <= 1; x++) {
    for (let y = -1; y <= 1; y++) {
      for (let z = -1; z <= 1; z++) {
        if (x === 0 && y === 0 && z === 0) continue;
        const stickers: Partial<Record<FaceKey, FaceKey>> = {};
        if (z === 1) stickers.front = 'front';
        if (z === -1) stickers.back = 'back';
        if (x === 1) stickers.right = 'right';
        if (x === -1) stickers.left = 'left';
        if (y === -1) stickers.top = 'top';
        if (y === 1) stickers.bottom = 'bottom';
        list.push({
          id: id++,
          pos: [x, y, z],
          rot: IDENTITY,
          stickers,
        });
      }
    }
  }
  return list;
}

function applyMoveToCubies(cubies: Cubie[], move: Move): Cubie[] {
  const axisIdx = move.axis === 'x' ? 0 : move.axis === 'y' ? 1 : 2;
  const R = rotMat90(move.axis, move.dir);
  return cubies.map((c) => {
    if (c.pos[axisIdx] !== move.layer) return c;
    return {
      ...c,
      pos: mulMat3Vec(R, c.pos),
      rot: mulMat3(R, c.rot),
    };
  });
}

function isCubeSolved(cubies: Cubie[]): boolean {
  const checks: Array<{ axisIdx: number; layer: number; targetNormal: Vec3 }> = [
    { axisIdx: 2, layer: 1, targetNormal: [0, 0, 1] },
    { axisIdx: 2, layer: -1, targetNormal: [0, 0, -1] },
    { axisIdx: 0, layer: 1, targetNormal: [1, 0, 0] },
    { axisIdx: 0, layer: -1, targetNormal: [-1, 0, 0] },
    { axisIdx: 1, layer: -1, targetNormal: [0, -1, 0] },
    { axisIdx: 1, layer: 1, targetNormal: [0, 1, 0] },
  ];

  for (const check of checks) {
    let expectedFace: FaceKey | null = null;
    for (const cubie of cubies) {
      if (cubie.pos[check.axisIdx] !== check.layer) continue;
      let found: FaceKey | null = null;
      for (const localKey of Object.keys(cubie.stickers) as FaceKey[]) {
        const worldNormal = mulMat3Vec(cubie.rot, FACE_BY_KEY[localKey].normal);
        if (
          worldNormal[0] === check.targetNormal[0] &&
          worldNormal[1] === check.targetNormal[1] &&
          worldNormal[2] === check.targetNormal[2]
        ) {
          found = cubie.stickers[localKey] ?? null;
          break;
        }
      }
      if (!found) return false;
      if (expectedFace === null) expectedFace = found;
      else if (expectedFace !== found) return false;
    }
  }
  return true;
}

const ALL_FACE_KEYS: FaceKey[] = ['front', 'back', 'right', 'left', 'top', 'bottom'];

interface CubieViewProps {
  cubie: Cubie;
  cubieSize: number;
  step: number;
  half: number;
  showInternalFaces: boolean;
  onStickerPointerDown: (
    e: React.PointerEvent<HTMLDivElement>,
    cubie: Cubie,
    faceKey: FaceKey
  ) => void;
}

const CubieView = React.memo<CubieViewProps>(
  ({ cubie, cubieSize, step, half, showInternalFaces, onStickerPointerDown }) => {
    const tx = cubie.pos[0] * step;
    const ty = cubie.pos[1] * step;
    const tz = cubie.pos[2] * step;
    const transform = `translate3d(${tx}px, ${ty}px, ${tz}px) ${mat3ToCssMatrix3d(cubie.rot)}`;

    const facesToRender = showInternalFaces
      ? ALL_FACE_KEYS
      : (Object.keys(cubie.stickers) as FaceKey[]);

    return (
      <div
        style={{
          width: cubieSize,
          height: cubieSize,
          marginLeft: -half,
          marginTop: -half,
          transform,
          transformStyle: 'preserve-3d',
        }}
        className="absolute top-1/2 left-1/2"
      >
        {facesToRender.map((faceKey) => {
          const stickerKey = cubie.stickers[faceKey];
          const faceSpec = FACE_BY_KEY[faceKey];
          const stickerSpec = stickerKey ? FACE_BY_KEY[stickerKey] : null;

          return (
            <div
              key={faceKey}
              onPointerDown={
                stickerSpec ? (e) => onStickerPointerDown(e, cubie, faceKey) : undefined
              }
              style={{
                width: cubieSize,
                height: cubieSize,
                transform: faceSpec.faceTransform(half),
                backfaceVisibility: 'hidden',
                touchAction: 'none',
                outline: '1px solid transparent',
              }}
              className={`absolute inset-0 rounded-[12px] bg-[#141418] p-[7px] flex items-center justify-center select-none ${
                stickerSpec ? 'cursor-grab active:cursor-grabbing' : ''
              }`}
            >
              {stickerSpec && (
                <>
                  <span aria-hidden="true" className="absolute -inset-[4px]" />
                  <div
                    className={`relative z-10 w-full h-full rounded-[14px] flex items-center justify-center ${stickerSpec.bg} border-2 ${stickerSpec.border} shadow-[inset_0_2px_3px_rgba(255,255,255,0.35),inset_0_-4px_8px_rgba(0,0,0,0.28)]`}
                  >
                    <TechIcon
                      name={stickerSpec.skill}
                      className={`text-[40px] sm:text-[46px] pointer-events-none drop-shadow-xs ${stickerSpec.iconColor}`}
                    />
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    );
  }
);
CubieView.displayName = 'CubieView';

const DEFAULT_VIEW = { x: -24, y: -32 };

const TechRubiksCube: React.FC = () => {
  const [cubies, setCubies] = useState<Cubie[]>(() => createSolvedCubies());
  const [activeMove, setActiveMove] = useState<(Move & { key: number }) | null>(null);
  const [moveCount, setMoveCount] = useState(0);
  const [hasScrambled, setHasScrambled] = useState(false);
  const [isTouchViewport, setIsTouchViewport] = useState(false);
  const [mobileInteractive, setMobileInteractive] = useState(false);
  const [isSolving, setIsSolving] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const cameraRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const moveQueueRef = useRef<Move[]>([]);
  const historyRef = useRef<Move[]>([]);
  const activeMoveRef = useRef<(Move & { key: number }) | null>(null);
  const moveKeyRef = useRef(0);
  const viewRef = useRef<{ x: number; y: number }>({ ...DEFAULT_VIEW });

  const applyCameraTransform = useCallback((smooth: boolean) => {
    const cam = cameraRef.current;
    if (!cam) return;
    cam.style.transition = smooth
      ? 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1)'
      : 'none';
    cam.style.transform = `scale3d(0.5, 0.5, 0.5) rotateX(${viewRef.current.x}deg) rotateY(${viewRef.current.y}deg)`;
  }, []);

  useLayoutEffect(() => {
    applyCameraTransform(false);
  }, [applyCameraTransform]);

  // 2x supersampled CSS-3D dimensions (downscaled via scale3d(0.5, 0.5, 0.5))
  const [cubieSize, setCubieSize] = useState(112);
  useEffect(() => {
    const coarseQuery = window.matchMedia('(pointer: coarse)');
    const updateDevice = () => {
      setCubieSize(window.innerWidth < 480 ? 92 : 112);
      setIsTouchViewport(coarseQuery.matches || window.innerWidth < 768);
    };
    updateDevice();
    window.addEventListener('resize', updateDevice);
    coarseQuery.addEventListener?.('change', updateDevice);
    return () => {
      window.removeEventListener('resize', updateDevice);
      coarseQuery.removeEventListener?.('change', updateDevice);
    };
  }, []);

  useEffect(() => {
    if (!mobileInteractive) return;
    const onOutsidePointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setMobileInteractive(false);
      }
    };
    document.addEventListener('pointerdown', onOutsidePointerDown);
    return () => document.removeEventListener('pointerdown', onOutsidePointerDown);
  }, [mobileInteractive]);

  const gap = 2;
  const step = cubieSize + gap;
  const half = cubieSize / 2;
  // Compact 6-face inner dark core blocks light through 1px seams while idle (replaces 102 internal faces)
  const coreSize = step * 2 + cubieSize - 28;
  const coreHalf = coreSize / 2;

  const solved = useMemo(() => isCubeSolved(cubies) && activeMove === null, [cubies, activeMove]);

  const startNextMove = useCallback(() => {
    if (activeMoveRef.current) return;
    const next = moveQueueRef.current.shift();
    if (!next) return;
    moveKeyRef.current += 1;
    const payload = { ...next, key: moveKeyRef.current };
    activeMoveRef.current = payload;
    setActiveMove(payload);
  }, []);

  const enqueueMoves = useCallback(
    (moves: Move[], recordHistory = true) => {
      for (const m of moves) {
        moveQueueRef.current.push(m);
        if (recordHistory) {
          historyRef.current.push({ axis: m.axis, layer: m.layer, dir: m.dir });
        }
      }
      startNextMove();
    },
    [startNextMove]
  );

  const handleTurnComplete = useCallback(() => {
    const current = activeMoveRef.current;
    if (!current) return;
    activeMoveRef.current = null;
    setCubies((prev) => applyMoveToCubies(prev, current));
    setActiveMove(null);
    setMoveCount((c) => c + 1);
    requestAnimationFrame(() => {
      startNextMove();
    });
  }, [startNextMove]);

  const dragRef = useRef<{
    mode: 'orbit' | 'sticker';
    pointerId: number;
    startX: number;
    startY: number;
    startViewX: number;
    startViewY: number;
    cubie?: Cubie;
    faceKey?: FaceKey;
    triggered?: boolean;
  } | null>(null);

  const captureOnStage = useCallback((pointerId: number) => {
    try {
      stageRef.current?.setPointerCapture(pointerId);
    } catch {
      // Ignore if pointer capture is unsupported or already released
    }
  }, []);

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' && !mobileInteractive) return;
    captureOnStage(e.pointerId);
    dragRef.current = {
      mode: 'orbit',
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startViewX: viewRef.current.x,
      startViewY: viewRef.current.y,
    };
  };

  const handleStickerPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>, cubie: Cubie, faceKey: FaceKey) => {
      e.stopPropagation();
      captureOnStage(e.pointerId);
      dragRef.current = {
        mode: 'sticker',
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        startViewX: viewRef.current.x,
        startViewY: viewRef.current.y,
        cubie,
        faceKey,
        triggered: false,
      };
    },
    [captureOnStage]
  );

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;

    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;

    if (d.mode === 'orbit') {
      // Direct DOM transform update -> 0 React re-renders while orbiting
      viewRef.current = {
        x: Math.max(-85, Math.min(85, d.startViewX - dy * 0.48)),
        y: d.startViewY + dx * 0.55,
      };
      applyCameraTransform(false);
      return;
    }

    const threshold = e.pointerType === 'touch' ? 12 : 18;
    if (d.mode === 'sticker' && !d.triggered && Math.hypot(dx, dy) >= threshold) {
      d.triggered = true;
      const cubie = d.cubie!;
      const localFace = FACE_BY_KEY[d.faceKey!];
      const worldNormal = mulMat3Vec(cubie.rot, localFace.normal);

      const tangents: Vec3[] = [];
      if (worldNormal[0] === 0) tangents.push([1, 0, 0]);
      if (worldNormal[1] === 0) tangents.push([0, 1, 0]);
      if (worldNormal[2] === 0) tangents.push([0, 0, 1]);

      let bestTangent = tangents[0];
      let bestDot = -Infinity;
      let bestSign: Dir = 1;

      for (const t of tangents) {
        const [sx, sy] = projectToScreen(t, viewRef.current.x, viewRef.current.y);
        const len = Math.hypot(sx, sy) || 1;
        const dot = (dx * sx + dy * sy) / len;
        if (Math.abs(dot) > bestDot) {
          bestDot = Math.abs(dot);
          bestTangent = t;
          bestSign = dot >= 0 ? 1 : -1;
        }
      }

      const moveVec: Vec3 = [
        bestTangent[0] * bestSign,
        bestTangent[1] * bestSign,
        bestTangent[2] * bestSign,
      ];

      const rotVec = cross(worldNormal, moveVec);
      let axis: Axis = 'y';
      let dir: Dir = 1;
      if (rotVec[0] !== 0) {
        axis = 'x';
        dir = rotVec[0] > 0 ? 1 : -1;
      } else if (rotVec[1] !== 0) {
        axis = 'y';
        dir = rotVec[1] > 0 ? 1 : -1;
      } else {
        axis = 'z';
        dir = rotVec[2] > 0 ? 1 : -1;
      }

      const axisIdx = axis === 'x' ? 0 : axis === 'y' ? 1 : 2;
      const layer = cubie.pos[axisIdx] as -1 | 0 | 1;

      setHasScrambled(true);
      enqueueMoves([{ axis, layer, dir, durationMs: 240 }], true);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current?.pointerId === e.pointerId) {
      dragRef.current = null;
    }
  };

  const handleShuffle = () => {
    if (moveQueueRef.current.length > 0 || activeMoveRef.current) return;
    const axes: Axis[] = ['x', 'y', 'z'];
    const outerLayers: Array<-1 | 1> = [-1, 1];
    const dirs: Dir[] = [1, -1];
    const moves: Move[] = [];
    let lastAxis: Axis | null = null;

    for (let i = 0; i < 24; i++) {
      const candidates = axes.filter((a) => a !== lastAxis);
      const axis = candidates[Math.floor(Math.random() * candidates.length)];
      const layer: -1 | 0 | 1 =
        Math.random() < 0.85
          ? outerLayers[Math.floor(Math.random() * outerLayers.length)]
          : 0;
      const dir = dirs[Math.floor(Math.random() * dirs.length)];
      moves.push({ axis, layer, dir, durationMs: 70 });
      lastAxis = axis;
    }

    setHasScrambled(true);
    enqueueMoves(moves, true);
  };

  const handleSolve = async () => {
    if (isSolving || moveQueueRef.current.length > 0 || activeMoveRef.current) return;
    if (solved) {
      viewRef.current = { ...DEFAULT_VIEW };
      applyCameraTransform(true);
      return;
    }

    setIsSolving(true);
    try {
      const { solveCubeThistlethwaite } = await import('../utils/thistlethwaite');
      await new Promise((r) => requestAnimationFrame(r));

      const solution = solveCubeThistlethwaite(cubies);
      historyRef.current = [];

      if (solution && solution.length > 0) {
        enqueueMoves(
          solution.map((m) => ({ ...m, durationMs: 75 })),
          false
        );
      } else {
        setCubies(createSolvedCubies());
        setMoveCount(0);
      }
    } finally {
      setIsSolving(false);
    }
  };

  const activeAxisIdx: 0 | 1 | 2 | null = activeMove
    ? activeMove.axis === 'x'
      ? 0
      : activeMove.axis === 'y'
      ? 1
      : 2
    : null;

  const { staticCubies, turningCubies } = useMemo(() => {
    if (!activeMove || activeAxisIdx === null) {
      return { staticCubies: cubies, turningCubies: [] as Cubie[] };
    }
    const stat: Cubie[] = [];
    const turn: Cubie[] = [];
    for (const c of cubies) {
      if (c.pos[activeAxisIdx] === activeMove.layer) turn.push(c);
      else stat.push(c);
    }
    return { staticCubies: stat, turningCubies: turn };
  }, [cubies, activeMove, activeAxisIdx]);

  const needsInternalFaces = (c: Cubie) =>
    activeMove !== null &&
    activeAxisIdx !== null &&
    Math.abs(c.pos[activeAxisIdx] - activeMove.layer) <= 1;

  const allowTouchCapture = !isTouchViewport || mobileInteractive;

  const turnRotateTarget = activeMove
    ? activeMove.axis === 'x'
      ? { rotateX: activeMove.dir * 90 }
      : activeMove.axis === 'y'
      ? { rotateY: activeMove.dir * 90 }
      : { rotateZ: activeMove.dir * 90 }
    : {};

  return (
    <div ref={rootRef} className="w-full space-y-2">
      {/* Open 3D Interactive Stage */}
      <div
        ref={stageRef}
        onPointerDown={handleStagePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{ perspective: '950px', touchAction: allowTouchCapture ? 'none' : 'pan-y' }}
        className={`relative h-[265px] sm:h-[300px] w-full flex items-center justify-center select-none ${
          allowTouchCapture ? 'cursor-grab active:cursor-grabbing' : ''
        }`}
      >
        {/* Lightweight radial ambient glow (replaces expensive blur-3xl filter) */}
        <div
          aria-hidden="true"
          style={{
            background: mobileInteractive
              ? 'radial-gradient(circle, rgba(139, 92, 246, 0.34) 0%, rgba(139, 92, 246, 0.1) 45%, transparent 72%)'
              : 'radial-gradient(circle, rgba(124, 58, 237, 0.22) 0%, rgba(124, 58, 237, 0.06) 45%, transparent 72%)',
          }}
          className="pointer-events-none absolute w-72 h-72 rounded-full transition-opacity duration-300"
        />

        {/* Camera / World Transform (transform managed imperatively via cameraRef) */}
        <div
          ref={cameraRef}
          style={{
            transformStyle: 'preserve-3d',
          }}
          className="relative w-0 h-0 will-change-transform"
        >
          {/* Compact 6-face inner core while idle (avoids 102 internal cubie faces) */}
          {!activeMove && (
            <div
              aria-hidden="true"
              style={{
                width: coreSize,
                height: coreSize,
                marginLeft: -coreHalf,
                marginTop: -coreHalf,
                transformStyle: 'preserve-3d',
              }}
              className="pointer-events-none absolute top-1/2 left-1/2"
            >
              {ALL_FACE_KEYS.map((faceKey) => (
                <div
                  key={faceKey}
                  style={{
                    width: coreSize,
                    height: coreSize,
                    transform: FACE_BY_KEY[faceKey].faceTransform(coreHalf),
                    backfaceVisibility: 'hidden',
                  }}
                  className="absolute inset-0 bg-[#141418]"
                />
              ))}
            </div>
          )}

          {/* Static cubies */}
          {staticCubies.map((c) => (
            <CubieView
              key={c.id}
              cubie={c}
              cubieSize={cubieSize}
              step={step}
              half={half}
              showInternalFaces={needsInternalFaces(c)}
              onStickerPointerDown={handleStickerPointerDown}
            />
          ))}

          {/* Active turning slice pivot */}
          {activeMove && (
            <motion.div
              key={activeMove.key}
              initial={{ rotateX: 0, rotateY: 0, rotateZ: 0 }}
              animate={turnRotateTarget}
              transition={{
                duration: (activeMove.durationMs ?? 240) / 1000,
                ease: [0.22, 1, 0.36, 1],
              }}
              onAnimationComplete={handleTurnComplete}
              style={{ transformStyle: 'preserve-3d' }}
              className="absolute inset-0"
            >
              {turningCubies.map((c) => (
                <CubieView
                  key={c.id}
                  cubie={c}
                  cubieSize={cubieSize}
                  step={step}
                  half={half}
                  showInternalFaces
                  onStickerPointerDown={handleStickerPointerDown}
                />
              ))}
            </motion.div>
          )}
        </div>
      </div>

      {/* Minimal icon-only floating controls */}
      <div className="flex items-center justify-center gap-2.5 pt-1">
        {isTouchViewport && (
          <button
            type="button"
            onClick={() => setMobileInteractive((v) => !v)}
            aria-label={mobileInteractive ? 'Desactivar giro 3D de cámara' : 'Activar giro 3D de cámara'}
            aria-pressed={mobileInteractive}
            title={mobileInteractive ? 'Desactivar cámara 3D' : 'Girar cámara 3D'}
            className={`inline-flex items-center justify-center w-9 h-9 rounded-full border transition-all cursor-pointer ${
              mobileInteractive
                ? 'bg-violet-600 text-white border-violet-500 shadow-lg shadow-violet-600/35 ring-2 ring-violet-400/40'
                : 'bg-zinc-200/70 dark:bg-zinc-900/70 hover:bg-violet-600 hover:text-white border-zinc-300/60 dark:border-zinc-800/80 text-zinc-700 dark:text-zinc-300'
            }`}
          >
            <TbRotate3D className="text-base" />
          </button>
        )}

        <button
          type="button"
          onClick={handleShuffle}
          aria-label="Mezclar cubo"
          title="Mezclar"
          className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-zinc-200/70 dark:bg-zinc-900/70 hover:bg-violet-600 hover:text-white border border-zinc-300/60 dark:border-zinc-800/80 text-zinc-700 dark:text-zinc-300 transition-colors cursor-pointer"
        >
          <FiShuffle className="text-sm" />
        </button>

        <button
          type="button"
          onClick={handleSolve}
          disabled={isSolving || (solved && moveCount === 0)}
          aria-label="Resolver cubo con algoritmo Thistlethwaite"
          title="Resolver (Thistlethwaite)"
          className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-zinc-200/70 dark:bg-zinc-900/70 hover:bg-violet-600 hover:text-white border border-zinc-300/60 dark:border-zinc-800/80 disabled:opacity-40 disabled:hover:bg-zinc-200/70 dark:disabled:hover:bg-zinc-900/70 disabled:hover:text-zinc-700 dark:disabled:hover:text-zinc-300 text-zinc-700 dark:text-zinc-300 transition-colors cursor-pointer disabled:cursor-default"
        >
          <FiRotateCcw className={`text-sm ${isSolving ? 'animate-spin' : ''}`} />
        </button>

        <AnimatePresence>
          {hasScrambled && solved && (
            <motion.span
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              aria-label="Cubo resuelto"
              title="Resuelto"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
            >
              <FiCheck className="text-sm" />
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default TechRubiksCube;
