import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FiPause, FiPlay, FiRefreshCw, FiTrash2 } from 'react-icons/fi';

const CELL_SIZE = 18;
const STEP_MS = 135;
const ALPHA_BUCKETS = 8;

// Classic Conway patterns (row, col) offsets
const GLIDER_SE: Array<[number, number]> = [
  [0, 1],
  [1, 2],
  [2, 0],
  [2, 1],
  [2, 2],
];

const GLIDER_SW: Array<[number, number]> = [
  [0, 1],
  [1, 0],
  [2, 0],
  [2, 1],
  [2, 2],
];

const LWSS: Array<[number, number]> = [
  [0, 1],
  [0, 4],
  [1, 0],
  [2, 0],
  [2, 4],
  [3, 0],
  [3, 1],
  [3, 2],
  [3, 3],
];

const R_PENTOMINO: Array<[number, number]> = [
  [0, 1],
  [0, 2],
  [1, 0],
  [1, 1],
  [2, 1],
];

function stampPattern(
  grid: Uint8Array,
  cols: number,
  rows: number,
  pattern: Array<[number, number]>,
  originR: number,
  originC: number
) {
  for (const [dr, dc] of pattern) {
    const r = ((originR + dr) % rows + rows) % rows;
    const c = ((originC + dc) % cols + cols) % cols;
    grid[r * cols + c] = 1;
  }
}

interface GameOfLifeBgProps {
  /** Ref to the parent section so pointer drags anywhere in empty space paint cells */
  containerRef: React.RefObject<HTMLElement | null>;
}

const GameOfLifeBg: React.FC<GameOfLifeBgProps> = ({ containerRef }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isPlaying, setIsPlaying] = useState(() => {
    if (typeof window === 'undefined') return true;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const playingRef = useRef(isPlaying);

  const isVisibleRef = useRef(false);
  const wakeLoopRef = useRef<() => void>(() => {});
  const colsRef = useRef(0);
  const rowsRef = useRef(0);
  const gridRef = useRef<Uint8Array>(new Uint8Array(0));
  const nextGridRef = useRef<Uint8Array>(new Uint8Array(0));
  const energyRef = useRef<Float32Array>(new Float32Array(0));
  const ageRef = useRef<Uint8Array>(new Uint8Array(0));
  const isDrawingRef = useRef(false);
  const lastPaintedRef = useRef<number>(-1);

  const seedBoard = useCallback((cols: number, rows: number) => {
    const total = cols * rows;
    const grid = new Uint8Array(total);
    const energy = new Float32Array(total);
    const age = new Uint8Array(total);

    if (cols > 10 && rows > 8) {
      stampPattern(grid, cols, rows, GLIDER_SE, 2, 3);
      stampPattern(grid, cols, rows, GLIDER_SW, 3, cols - 7);
      stampPattern(grid, cols, rows, LWSS, Math.floor(rows * 0.25), 2);
      stampPattern(grid, cols, rows, LWSS, Math.floor(rows * 0.72), Math.floor(cols * 0.75));
      stampPattern(grid, cols, rows, R_PENTOMINO, Math.floor(rows * 0.5), Math.max(4, Math.floor(cols * 0.14)));
      stampPattern(grid, cols, rows, R_PENTOMINO, Math.floor(rows * 0.45), Math.min(cols - 6, Math.floor(cols * 0.85)));

      for (let i = 0; i < total; i++) {
        if (Math.random() < 0.065) {
          grid[i] = 1;
        }
      }
    }

    for (let i = 0; i < total; i++) {
      if (grid[i]) {
        energy[i] = 1;
        age[i] = 1;
      }
    }

    gridRef.current = grid;
    nextGridRef.current = new Uint8Array(total);
    energyRef.current = energy;
    ageRef.current = age;
  }, []);

  const paintAtClient = useCallback((clientX: number, clientY: number, burst = false) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;

    const cols = colsRef.current;
    const rows = rowsRef.current;
    if (cols === 0 || rows === 0) return;

    const c = Math.floor(x / CELL_SIZE);
    const r = Math.floor(y / CELL_SIZE);
    const idx = r * cols + c;
    if (!burst && idx === lastPaintedRef.current) return;
    lastPaintedRef.current = idx;

    const grid = gridRef.current;
    const energy = energyRef.current;
    const age = ageRef.current;

    const setAlive = (rr: number, cc: number) => {
      const wr = ((rr % rows) + rows) % rows;
      const wc = ((cc % cols) + cols) % cols;
      const k = wr * cols + wc;
      grid[k] = 1;
      energy[k] = 1;
      age[k] = 1;
    };

    if (burst) {
      const pattern = Math.random() > 0.5 ? GLIDER_SE : GLIDER_SW;
      for (const [dr, dc] of pattern) {
        setAlive(r + dr - 1, c + dc - 1);
      }
    } else {
      setAlive(r, c);
      if (Math.random() > 0.35) setAlive(r, c + 1);
      if (Math.random() > 0.5) setAlive(r + 1, c);
    }

    wakeLoopRef.current();
  }, []);

  const handleTogglePlay = () => {
    setIsPlaying((p) => {
      const next = !p;
      playingRef.current = next;
      if (next) wakeLoopRef.current();
      return next;
    });
  };

  const handleRandomize = () => {
    seedBoard(colsRef.current, rowsRef.current);
    wakeLoopRef.current();
  };

  const handleClear = () => {
    gridRef.current.fill(0);
    energyRef.current.fill(0);
    ageRef.current.fill(0);
    wakeLoopRef.current();
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Offscreen canvas caches static grid lines so they are drawn once per resize/theme change
    const gridCanvas = document.createElement('canvas');
    const gridCtx = gridCanvas.getContext('2d');

    const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
    let isDark = document.documentElement.classList.contains('dark') || darkQuery.matches;
    let cssWidth = 0;
    let cssHeight = 0;
    let currentDpr = 1;

    // Reusable bucket arrays to batch cell fills by color + quantized opacity (zero per-frame allocations)
    const violetBuckets: number[][] = Array.from({ length: ALPHA_BUCKETS }, () => []);
    const fuchsiaBuckets: number[][] = Array.from({ length: ALPHA_BUCKETS }, () => []);
    const violetStyles: string[] = [];
    const fuchsiaStyles: string[] = [];

    const rebuildColorTables = () => {
      const maxAlpha = isDark ? 0.42 : 0.32;
      violetStyles.length = 0;
      fuchsiaStyles.length = 0;
      for (let b = 0; b < ALPHA_BUCKETS; b++) {
        const a = (((b + 1) / ALPHA_BUCKETS) * maxAlpha).toFixed(3);
        violetStyles.push(`rgba(124, 58, 237, ${a})`);
        fuchsiaStyles.push(`rgba(217, 70, 239, ${a})`);
      }
    };

    const redrawCachedGrid = () => {
      if (!gridCtx || cssWidth <= 0 || cssHeight <= 0) return;
      gridCanvas.width = Math.max(1, Math.floor(cssWidth * currentDpr));
      gridCanvas.height = Math.max(1, Math.floor(cssHeight * currentDpr));
      gridCtx.setTransform(currentDpr, 0, 0, currentDpr, 0, 0);
      gridCtx.clearRect(0, 0, cssWidth, cssHeight);

      const cols = colsRef.current;
      const rows = rowsRef.current;
      const width = cols * CELL_SIZE;
      const height = rows * CELL_SIZE;

      gridCtx.strokeStyle = isDark ? 'rgba(139, 92, 246, 0.055)' : 'rgba(124, 58, 237, 0.06)';
      gridCtx.lineWidth = 1;
      gridCtx.beginPath();
      for (let c = 0; c <= cols; c++) {
        const x = c * CELL_SIZE + 0.5;
        gridCtx.moveTo(x, 0);
        gridCtx.lineTo(x, height);
      }
      for (let r = 0; r <= rows; r++) {
        const y = r * CELL_SIZE + 0.5;
        gridCtx.moveTo(0, y);
        gridCtx.lineTo(width, y);
      }
      gridCtx.stroke();
    };

    rebuildColorTables();

    let rafId = 0;
    let lastStep = performance.now();

    const stopLoop = () => {
      if (rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const stepGeneration = () => {
      const cols = colsRef.current;
      const rows = rowsRef.current;
      const grid = gridRef.current;
      const next = nextGridRef.current;
      const age = ageRef.current;
      let aliveCount = 0;

      for (let r = 0; r < rows; r++) {
        const rUp = r === 0 ? rows - 1 : r - 1;
        const rDn = r === rows - 1 ? 0 : r + 1;
        const rowOff = r * cols;
        const upOff = rUp * cols;
        const dnOff = rDn * cols;

        for (let c = 0; c < cols; c++) {
          const cL = c === 0 ? cols - 1 : c - 1;
          const cR = c === cols - 1 ? 0 : c + 1;

          const neighbors =
            grid[upOff + cL] +
            grid[upOff + c] +
            grid[upOff + cR] +
            grid[rowOff + cL] +
            grid[rowOff + cR] +
            grid[dnOff + cL] +
            grid[dnOff + c] +
            grid[dnOff + cR];

          const idx = rowOff + c;
          const alive = grid[idx];
          const willLive = alive ? (neighbors === 2 || neighbors === 3 ? 1 : 0) : neighbors === 3 ? 1 : 0;
          next[idx] = willLive;
          if (willLive) {
            aliveCount++;
            age[idx] = Math.min(255, age[idx] + 1);
          } else {
            age[idx] = 0;
          }
        }
      }

      gridRef.current = next;
      nextGridRef.current = grid;

      if (aliveCount < 8 && cols > 10 && rows > 8 && !isDrawingRef.current) {
        const fromLeft = Math.random() > 0.5;
        stampPattern(
          gridRef.current,
          cols,
          rows,
          fromLeft ? GLIDER_SE : GLIDER_SW,
          Math.floor(Math.random() * rows),
          fromLeft ? 1 : cols - 4
        );
      }
    };

    const draw = (now: number) => {
      if (!isVisibleRef.current || document.hidden) {
        rafId = 0;
        return;
      }

      if (playingRef.current && now - lastStep >= STEP_MS) {
        stepGeneration();
        lastStep = now;
      }

      const cols = colsRef.current;
      const rows = rowsRef.current;
      const grid = gridRef.current;
      const energy = energyRef.current;
      const age = ageRef.current;

      ctx.clearRect(0, 0, cssWidth, cssHeight);
      if (gridCanvas.width > 0 && gridCanvas.height > 0) {
        ctx.drawImage(gridCanvas, 0, 0, cssWidth, cssHeight);
      }

      for (let b = 0; b < ALPHA_BUCKETS; b++) {
        violetBuckets[b].length = 0;
        fuchsiaBuckets[b].length = 0;
      }

      let hasAnimatingEnergy = false;
      const trailWeight = isDark ? 0.48 : 0.44;

      for (let r = 0; r < rows; r++) {
        const rowOff = r * cols;
        for (let c = 0; c < cols; c++) {
          const idx = rowOff + c;
          const alive = grid[idx];
          if (alive) {
            if (energy[idx] < 1) {
              energy[idx] = Math.min(1, energy[idx] + 0.35);
              hasAnimatingEnergy = true;
            }
          } else if (energy[idx] > 0.015) {
            energy[idx] *= 0.87;
            hasAnimatingEnergy = true;
          } else {
            energy[idx] = 0;
            continue;
          }

          const strength = alive ? energy[idx] : energy[idx] * trailWeight;
          const bucket = Math.min(
            ALPHA_BUCKETS - 1,
            Math.max(0, Math.floor(strength * ALPHA_BUCKETS))
          );
          const cellAge = age[idx];
          if (cellAge > 0 && cellAge <= 3) {
            fuchsiaBuckets[bucket].push(c, r);
          } else {
            violetBuckets[bucket].push(c, r);
          }
        }
      }

      const pad = 2.5;
      const size = CELL_SIZE - pad * 2;
      const radius = 3.5;

      for (let b = 0; b < ALPHA_BUCKETS; b++) {
        const vb = violetBuckets[b];
        if (vb.length > 0) {
          ctx.fillStyle = violetStyles[b];
          ctx.beginPath();
          for (let i = 0; i < vb.length; i += 2) {
            ctx.roundRect(vb[i] * CELL_SIZE + pad, vb[i + 1] * CELL_SIZE + pad, size, size, radius);
          }
          ctx.fill();
        }

        const fb = fuchsiaBuckets[b];
        if (fb.length > 0) {
          ctx.fillStyle = fuchsiaStyles[b];
          ctx.beginPath();
          for (let i = 0; i < fb.length; i += 2) {
            ctx.roundRect(fb[i] * CELL_SIZE + pad, fb[i + 1] * CELL_SIZE + pad, size, size, radius);
          }
          ctx.fill();
        }
      }

      // Only continue rAF if simulation is playing or energy trails are still fading
      if (playingRef.current || hasAnimatingEnergy) {
        rafId = requestAnimationFrame(draw);
      } else {
        rafId = 0;
      }
    };

    const startLoop = () => {
      if (!isVisibleRef.current || document.hidden) return;
      if (rafId === 0) {
        lastStep = performance.now();
        rafId = requestAnimationFrame(draw);
      }
    };

    wakeLoopRef.current = startLoop;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      cssWidth = Math.max(1, rect.width);
      cssHeight = Math.max(1, rect.height);
      currentDpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(cssWidth * currentDpr));
      canvas.height = Math.max(1, Math.floor(cssHeight * currentDpr));
      ctx.setTransform(currentDpr, 0, 0, currentDpr, 0, 0);

      const newCols = Math.max(1, Math.ceil(cssWidth / CELL_SIZE));
      const newRows = Math.max(1, Math.ceil(cssHeight / CELL_SIZE));

      if (newCols !== colsRef.current || newRows !== rowsRef.current) {
        colsRef.current = newCols;
        rowsRef.current = newRows;
        seedBoard(newCols, newRows);
      }

      redrawCachedGrid();
      startLoop();
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisibleRef.current = entry.isIntersecting;
        if (entry.isIntersecting) startLoop();
        else stopLoop();
      },
      { threshold: 0 }
    );
    io.observe(container);

    const onThemeChange = () => {
      const nextDark = document.documentElement.classList.contains('dark') || darkQuery.matches;
      if (nextDark !== isDark) {
        isDark = nextDark;
        rebuildColorTables();
        redrawCachedGrid();
        startLoop();
      }
    };

    const mo = new MutationObserver(onThemeChange);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    darkQuery.addEventListener?.('change', onThemeChange);

    const onVisibility = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };
    document.addEventListener('visibilitychange', onVisibility);

    const isInteractiveTarget = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return false;
      return Boolean(target.closest('a, button, input, textarea, select'));
    };

    const onPointerDown = (e: PointerEvent) => {
      if (isInteractiveTarget(e.target)) return;
      isDrawingRef.current = true;
      lastPaintedRef.current = -1;
      paintAtClient(e.clientX, e.clientY, true);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDrawingRef.current) return;
      paintAtClient(e.clientX, e.clientY, false);
    };

    const onPointerUp = () => {
      isDrawingRef.current = false;
      lastPaintedRef.current = -1;
    };

    container.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    return () => {
      stopLoop();
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      darkQuery.removeEventListener?.('change', onThemeChange);
      document.removeEventListener('visibilitychange', onVisibility);
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, [containerRef, paintAtClient, seedBoard]);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none [mask-image:radial-gradient(ellipse_at_center,black_55%,transparent_100%)]"
      />

      {/* Discreet icon-only controls tucked in the bottom-right corner */}
      <div className="absolute bottom-4 right-4 sm:bottom-6 sm:right-6 z-20 flex items-center gap-1.5">
        <button
          type="button"
          onClick={handleTogglePlay}
          aria-label={isPlaying ? 'Pausar Juego de la Vida' : 'Reanudar Juego de la Vida'}
          title={isPlaying ? 'Pausar' : 'Reanudar'}
          className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white/75 dark:bg-zinc-900/75 hover:bg-violet-600 hover:text-white border border-zinc-200/80 dark:border-zinc-800/80 text-zinc-600 dark:text-zinc-300 backdrop-blur-md transition-colors cursor-pointer"
        >
          {isPlaying ? <FiPause className="text-xs" /> : <FiPlay className="text-xs translate-x-[0.5px]" />}
        </button>

        <button
          type="button"
          onClick={handleRandomize}
          aria-label="Regenerar células"
          title="Regenerar"
          className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white/75 dark:bg-zinc-900/75 hover:bg-violet-600 hover:text-white border border-zinc-200/80 dark:border-zinc-800/80 text-zinc-600 dark:text-zinc-300 backdrop-blur-md transition-colors cursor-pointer"
        >
          <FiRefreshCw className="text-xs" />
        </button>

        <button
          type="button"
          onClick={handleClear}
          aria-label="Limpiar tablero"
          title="Limpiar"
          className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white/75 dark:bg-zinc-900/75 hover:bg-violet-600 hover:text-white border border-zinc-200/80 dark:border-zinc-800/80 text-zinc-600 dark:text-zinc-300 backdrop-blur-md transition-colors cursor-pointer"
        >
          <FiTrash2 className="text-xs" />
        </button>
      </div>
    </>
  );
};

export default GameOfLifeBg;
