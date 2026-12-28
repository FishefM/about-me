import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FiPause, FiPlay, FiRefreshCw, FiTrash2 } from 'react-icons/fi';

const CELL_SIZE = 18;
const STEP_MS = 135;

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
  playingRef.current = isPlaying;

  const isVisibleRef = useRef(false);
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
      // Seed well-known patterns mainly toward the left/right margins + edges
      stampPattern(grid, cols, rows, GLIDER_SE, 2, 3);
      stampPattern(grid, cols, rows, GLIDER_SW, 3, cols - 7);
      stampPattern(grid, cols, rows, LWSS, Math.floor(rows * 0.25), 2);
      stampPattern(grid, cols, rows, LWSS, Math.floor(rows * 0.72), Math.floor(cols * 0.75));
      stampPattern(grid, cols, rows, R_PENTOMINO, Math.floor(rows * 0.5), Math.max(4, Math.floor(cols * 0.14)));
      stampPattern(grid, cols, rows, R_PENTOMINO, Math.floor(rows * 0.45), Math.min(cols - 6, Math.floor(cols * 0.85)));

      // Light organic scatter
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
      // Single click stamps a lively glider or mini-cluster so even one click creates motion
      const pattern = Math.random() > 0.5 ? GLIDER_SE : GLIDER_SW;
      for (const [dr, dc] of pattern) {
        setAlive(r + dr - 1, c + dc - 1);
      }
    } else {
      // Smooth brush while dragging
      setAlive(r, c);
      if (Math.random() > 0.35) setAlive(r, c + 1);
      if (Math.random() > 0.5) setAlive(r + 1, c);
    }
  }, []);

  const handleRandomize = () => {
    seedBoard(colsRef.current, rowsRef.current);
  };

  const handleClear = () => {
    gridRef.current.fill(0);
    energyRef.current.fill(0);
    ageRef.current.fill(0);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const newCols = Math.max(1, Math.ceil(rect.width / CELL_SIZE));
      const newRows = Math.max(1, Math.ceil(rect.height / CELL_SIZE));

      if (newCols !== colsRef.current || newRows !== rowsRef.current) {
        colsRef.current = newCols;
        rowsRef.current = newRows;
        seedBoard(newCols, newRows);
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisibleRef.current = entry.isIntersecting;
      },
      { threshold: 0 }
    );
    io.observe(container);

    // Attach pointer listeners on the whole Contact section (skipping interactive controls)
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

    let rafId = 0;
    let lastStep = performance.now();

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

      // Swap buffers
      gridRef.current = next;
      nextGridRef.current = grid;

      // Gently inject a fresh glider if population gets nearly extinct while playing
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

    const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const draw = (now: number) => {
      rafId = requestAnimationFrame(draw);
      if (!isVisibleRef.current) return;

      if (playingRef.current && now - lastStep >= STEP_MS) {
        stepGeneration();
        lastStep = now;
      }

      const cols = colsRef.current;
      const rows = rowsRef.current;
      const grid = gridRef.current;
      const energy = energyRef.current;
      const age = ageRef.current;
      const width = cols * CELL_SIZE;
      const height = rows * CELL_SIZE;

      ctx.clearRect(0, 0, width, height);

      const isDark =
        document.documentElement.classList.contains('dark') || darkQuery.matches;

      // Very subtle grid lines
      ctx.strokeStyle = isDark ? 'rgba(139, 92, 246, 0.055)' : 'rgba(124, 58, 237, 0.06)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let c = 0; c <= cols; c++) {
        const x = c * CELL_SIZE + 0.5;
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let r = 0; r <= rows; r++) {
        const y = r * CELL_SIZE + 0.5;
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      // Update energy trail & render cells
      const pad = 2.5;
      const size = CELL_SIZE - pad * 2;
      const radius = 3.5;

      for (let r = 0; r < rows; r++) {
        const rowOff = r * cols;
        const y = r * CELL_SIZE + pad;
        for (let c = 0; c < cols; c++) {
          const idx = rowOff + c;
          if (grid[idx]) {
            energy[idx] = Math.min(1, energy[idx] + 0.35);
          } else if (energy[idx] > 0.015) {
            energy[idx] *= 0.87;
          } else {
            energy[idx] = 0;
            continue;
          }

          const e = energy[idx];
          const x = c * CELL_SIZE + pad;

          // Young / freshly born cells lean fuchsia; mature stable cells glow rich violet
          const cellAge = age[idx];
          const alpha = isDark ? e * (grid[idx] ? 0.42 : 0.2) : e * (grid[idx] ? 0.32 : 0.14);

          if (cellAge > 0 && cellAge <= 3) {
            ctx.fillStyle = `rgba(217, 70, 239, ${alpha})`; // fuchsia-500
          } else {
            ctx.fillStyle = `rgba(124, 58, 237, ${alpha})`; // violet-600
          }

          ctx.beginPath();
          ctx.roundRect(x, y, size, size, radius);
          ctx.fill();
        }
      }
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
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
          onClick={() => setIsPlaying((p) => !p)}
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
