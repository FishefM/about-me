// Pure TypeScript 4-phase Thistlethwaite Rubik's Cube Solver (G0 -> G1 -> G2 -> G3 -> G4)
// Zero external dependencies. Lazy-loaded only when the user clicks "Resolver".

export type Axis = 'x' | 'y' | 'z';
export type Dir = 1 | -1;
export type FaceKey = 'front' | 'right' | 'top' | 'left' | 'bottom' | 'back';
export type Vec3 = [number, number, number];
export type Mat3 = [Vec3, Vec3, Vec3];

export interface SolverCubie {
  pos: Vec3;
  rot: Mat3;
  stickers: Partial<Record<FaceKey, FaceKey>>;
}

export interface CubeMove {
  axis: Axis;
  layer: -1 | 0 | 1;
  dir: Dir;
}

const FACE_NORMALS: Record<FaceKey, Vec3> = {
  front: [0, 0, 1],
  back: [0, 0, -1],
  right: [1, 0, 0],
  left: [-1, 0, 0],
  top: [0, -1, 0],
  bottom: [0, 1, 0],
};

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
  return [
    [
      a[0][0] * b[0][0] + a[0][1] * b[1][0] + a[0][2] * b[2][0],
      a[0][0] * b[0][1] + a[0][1] * b[1][1] + a[0][2] * b[2][1],
      a[0][0] * b[0][2] + a[0][1] * b[1][2] + a[0][2] * b[2][2],
    ],
    [
      a[1][0] * b[0][0] + a[1][1] * b[1][0] + a[1][2] * b[2][0],
      a[1][0] * b[0][1] + a[1][1] * b[1][1] + a[1][2] * b[2][1],
      a[1][0] * b[0][2] + a[1][1] * b[1][2] + a[1][2] * b[2][2],
    ],
    [
      a[2][0] * b[0][0] + a[2][1] * b[1][0] + a[2][2] * b[2][0],
      a[2][0] * b[0][1] + a[2][1] * b[1][1] + a[2][2] * b[2][1],
      a[2][0] * b[0][2] + a[2][1] * b[1][2] + a[2][2] * b[2][2],
    ],
  ];
}

function mulMat3Vec(m: Mat3, v: Vec3): Vec3 {
  return [
    m[0][0] * v[0] + m[0][1] * v[1] + m[0][2] * v[2],
    m[1][0] * v[0] + m[1][1] * v[1] + m[1][2] * v[2],
    m[2][0] * v[0] + m[2][1] * v[1] + m[2][2] * v[2],
  ];
}

function transposeMat3(m: Mat3): Mat3 {
  return [
    [m[0][0], m[1][0], m[2][0]],
    [m[0][1], m[1][1], m[2][1]],
    [m[0][2], m[1][2], m[2][2]],
  ];
}

// ---------------------------------------------------------------------------
// Canonical 12 Edges & 8 Corners (in CSS 3D: +X=R, -X=L, -Y=U, +Y=D, +Z=F, -Z=B)
// ---------------------------------------------------------------------------

// 0..7 = UD edges (0,2,4,6 = M-slice; 1,3,5,7 = S-slice), 8..11 = E-slice
const EDGE_POS: Vec3[] = [
  [0, -1, 1],  // 0: UF (M)
  [1, -1, 0],  // 1: UR (S)
  [0, -1, -1], // 2: UB (M)
  [-1, -1, 0], // 3: UL (S)
  [0, 1, 1],   // 4: DF (M)
  [1, 1, 0],   // 5: DR (S)
  [0, 1, -1],  // 6: DB (M)
  [-1, 1, 0],  // 7: DL (S)
  [1, 0, 1],   // 8: FR (E)
  [-1, 0, 1],  // 9: FL (E)
  [1, 0, -1],  // 10: BR (E)
  [-1, 0, -1], // 11: BL (E)
];

// Primary reference face for each edge cubie (U/D for 0..7, F/B for 8..11)
const EDGE_REF_FACE: FaceKey[] = [
  'top', 'top', 'top', 'top',
  'bottom', 'bottom', 'bottom', 'bottom',
  'front', 'front', 'back', 'back',
];

const EDGE_SEC_FACE: FaceKey[] = [
  'front', 'right', 'back', 'left',
  'front', 'right', 'back', 'left',
  'right', 'left', 'right', 'left',
];

// 8 corners (0..3 = Tetrad 0 where x*y*z = -1; 4..7 = Tetrad 1 where x*y*z = +1)
const CORNER_POS: Vec3[] = [
  [1, -1, 1],   // 0: UFR
  [-1, -1, -1], // 1: UBL
  [-1, 1, 1],   // 2: DFL
  [1, 1, -1],   // 3: DBR
  [-1, -1, 1],  // 4: UFL
  [1, -1, -1],  // 5: UBR
  [1, 1, 1],    // 6: DFR
  [-1, 1, -1],  // 7: DBL
];

const CORNER_UD_FACE: FaceKey[] = [
  'top', 'top', 'bottom', 'bottom',
  'top', 'top', 'bottom', 'bottom',
];

interface BasicMoveDef {
  name: string;
  faceIdx: number; // 0=U, 1=D, 2=R, 3=L, 4=F, 5=B
  axis: Axis;
  layer: -1 | 1;
  quarterTurns: 1 | 2 | 3; // 1 = dir +1, 2 = 180deg, 3 = dir -1
  singleSteps: CubeMove[];
}

const FACE_DEFS: Array<{ code: string; axis: Axis; layer: -1 | 1 }> = [
  { code: 'U', axis: 'y', layer: -1 },
  { code: 'D', axis: 'y', layer: 1 },
  { code: 'R', axis: 'x', layer: 1 },
  { code: 'L', axis: 'x', layer: -1 },
  { code: 'F', axis: 'z', layer: 1 },
  { code: 'B', axis: 'z', layer: -1 },
];

// 18 standard outer-face moves: for each face (0..5), +90 (0), 180 (1), -90 (2)
const MOVES_18: BasicMoveDef[] = [];
for (let f = 0; f < 6; f++) {
  const { code, axis, layer } = FACE_DEFS[f];
  MOVES_18.push({
    name: `${code}+`,
    faceIdx: f,
    axis,
    layer,
    quarterTurns: 1,
    singleSteps: [{ axis, layer, dir: 1 }],
  });
  MOVES_18.push({
    name: `${code}2`,
    faceIdx: f,
    axis,
    layer,
    quarterTurns: 2,
    singleSteps: [
      { axis, layer, dir: 1 },
      { axis, layer, dir: 1 },
    ],
  });
  MOVES_18.push({
    name: `${code}-`,
    faceIdx: f,
    axis,
    layer,
    quarterTurns: 3,
    singleSteps: [{ axis, layer, dir: -1 }],
  });
}

// Phase allowed move indices into MOVES_18:
// Faces: 0=U(0,1,2), 1=D(3,4,5), 2=R(6,7,8), 3=L(9,10,11), 4=F(12,13,14), 5=B(15,16,17)
const PHASE_MOVES: number[][] = [
  // G0 -> G1: all 18 moves
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17],
  // G1 -> G2: <U, D, R, L, F2, B2> (14 moves)
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 16],
  // G2 -> G3: <U, D, R2, L2, F2, B2> (10 moves)
  [0, 1, 2, 3, 4, 5, 7, 10, 13, 16],
  // G3 -> G4: <U2, D2, R2, L2, F2, B2> (6 moves)
  [1, 4, 7, 10, 13, 16],
];

// ---------------------------------------------------------------------------
// Compact Cubie State: ep[12], eo[12], cp[8], co[8]
// ep[slot] = which edge piece is at `slot`; eo[slot] = orientation (0/1)
// cp[slot] = which corner piece is at `slot`; co[slot] = orientation (0/1/2)
// ---------------------------------------------------------------------------

interface CubeState {
  ep: Uint8Array;
  eo: Uint8Array;
  cp: Uint8Array;
  co: Uint8Array;
}

function cloneState(s: CubeState): CubeState {
  return {
    ep: new Uint8Array(s.ep),
    eo: new Uint8Array(s.eo),
    cp: new Uint8Array(s.cp),
    co: new Uint8Array(s.co),
  };
}

function solvedState(): CubeState {
  return {
    ep: new Uint8Array([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]),
    eo: new Uint8Array(12),
    cp: new Uint8Array([0, 1, 2, 3, 4, 5, 6, 7]),
    co: new Uint8Array(8),
  };
}

function findEdgeSlot(pos: Vec3): number {
  for (let i = 0; i < 12; i++) {
    const p = EDGE_POS[i];
    if (p[0] === pos[0] && p[1] === pos[1] && p[2] === pos[2]) return i;
  }
  return -1;
}

function findCornerSlot(pos: Vec3): number {
  for (let i = 0; i < 8; i++) {
    const p = CORNER_POS[i];
    if (p[0] === pos[0] && p[1] === pos[1] && p[2] === pos[2]) return i;
  }
  return -1;
}

// Compute edge orientation (0/1) of edge cubie `piece` with canonical matrix `rot` sitting at `slot`
function computeEdgeOri(piece: number, slot: number, rot: Mat3): number {
  const refNormal = mulMat3Vec(rot, FACE_NORMALS[EDGE_REF_FACE[piece]]);
  if (slot < 8) {
    // UD slot: good iff reference sticker faces U/D (y !== 0)
    return refNormal[1] !== 0 ? 0 : 1;
  }
  // E-slice slot: good iff reference sticker faces F/B (z !== 0)
  return refNormal[2] !== 0 ? 0 : 1;
}

// Compute corner orientation (0/1/2) of corner cubie `piece` with canonical matrix `rot` sitting at `slot`
function computeCornerOri(piece: number, slot: number, rot: Mat3): number {
  const udNormal = mulMat3Vec(rot, FACE_NORMALS[CORNER_UD_FACE[piece]]);
  if (udNormal[1] !== 0) return 0;
  const p = CORNER_POS[slot];
  const parity = p[0] * p[1] * p[2]; // -1 for tetrad 0, +1 for tetrad 1
  const facesX = udNormal[0] !== 0;
  return facesX === (parity === 1) ? 1 : 2;
}

// Auto-generated transition tables for the 18 moves (derived directly from rotMat90!)
interface MoveEffect {
  epPerm: Uint8Array; // new_ep[slot] = old_ep[epPerm[slot]]
  eoDelta: Uint8Array; // new_eo[slot] = (old_eo[epPerm[slot]] ^ eoDelta[slot])
  cpPerm: Uint8Array; // new_cp[slot] = old_cp[cpPerm[slot]]
  coDelta: Uint8Array; // new_co[slot] = (old_co[cpPerm[slot]] + coDelta[slot]) % 3
}

const MOVE_EFFECTS: MoveEffect[] = [];

function initMoveEffects() {
  if (MOVE_EFFECTS.length > 0) return;

  const idMat: Mat3 = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ];

  for (let m = 0; m < 18; m++) {
    const def = MOVES_18[m];
    const axisIdx = def.axis === 'x' ? 0 : def.axis === 'y' ? 1 : 2;
    let R = idMat;
    for (const step of def.singleSteps) {
      R = mulMat3(rotMat90(step.axis, step.dir), R);
    }

    const epPerm = new Uint8Array(12);
    const eoDelta = new Uint8Array(12);
    for (let src = 0; src < 12; src++) {
      const p = EDGE_POS[src];
      if (p[axisIdx] === def.layer) {
        const dstPos = mulMat3Vec(R, p);
        const dst = findEdgeSlot(dstPos);
        epPerm[dst] = src;
        eoDelta[dst] = computeEdgeOri(src, dst, R);
      } else {
        epPerm[src] = src;
        eoDelta[src] = 0;
      }
    }

    const cpPerm = new Uint8Array(8);
    const coDelta = new Uint8Array(8);
    for (let src = 0; src < 8; src++) {
      const p = CORNER_POS[src];
      if (p[axisIdx] === def.layer) {
        const dstPos = mulMat3Vec(R, p);
        const dst = findCornerSlot(dstPos);
        cpPerm[dst] = src;
        coDelta[dst] = computeCornerOri(src, dst, R);
      } else {
        cpPerm[src] = src;
        coDelta[src] = 0;
      }
    }

    MOVE_EFFECTS.push({ epPerm, eoDelta, cpPerm, coDelta });
  }
}

function applyMoveIdx(src: CubeState, m: number): CubeState {
  const eff = MOVE_EFFECTS[m];
  const ep = new Uint8Array(12);
  const eo = new Uint8Array(12);
  for (let i = 0; i < 12; i++) {
    const from = eff.epPerm[i];
    ep[i] = src.ep[from];
    eo[i] = src.eo[from] ^ eff.eoDelta[i];
  }
  const cp = new Uint8Array(8);
  const co = new Uint8Array(8);
  for (let i = 0; i < 8; i++) {
    const from = eff.cpPerm[i];
    cp[i] = src.cp[from];
    co[i] = (src.co[from] + eff.coDelta[i]) % 3;
  }
  return { ep, eo, cp, co };
}

// ---------------------------------------------------------------------------
// Combinatorial Indexing Helpers
// ---------------------------------------------------------------------------

const FACT4 = [1, 1, 2, 6, 24];
const FACT8 = [1, 1, 2, 6, 24, 120, 720, 5040, 40320];

// Precomputed binomial coefficients C(n, k)
const BINOM: number[][] = Array.from({ length: 13 }, (_, n) =>
  Array.from({ length: 6 }, (_, k) => {
    if (k > n) return 0;
    if (k === 0 || k === n) return 1;
    let res = 1;
    for (let i = 1; i <= k; i++) res = (res * (n - i + 1)) / i;
    return Math.round(res);
  })
);

// Rank a 4-subset of {0..n-1} into [0, C(n,4)-1]
function rankCombo4(present: boolean[], n: number): number {
  let rank = 0;
  let k = 4;
  for (let i = n - 1; i >= 0 && k > 0; i--) {
    if (present[i]) {
      rank += BINOM[i][k];
      k--;
    }
  }
  return rank;
}

// Rank a permutation of 4 distinct values in {0..3} into [0..23]
function rankPerm4(a: number, b: number, c: number, d: number): number {
  const arr = [a, b, c, d];
  let rank = 0;
  for (let i = 0; i < 4; i++) {
    let smaller = 0;
    for (let j = i + 1; j < 4; j++) {
      if (arr[j] < arr[i]) smaller++;
    }
    rank += smaller * FACT4[3 - i];
  }
  return rank;
}

// Rank a permutation of 8 distinct values in {0..7} into [0..40319]
function rankPerm8(arr: Uint8Array): number {
  let rank = 0;
  for (let i = 0; i < 8; i++) {
    let smaller = 0;
    for (let j = i + 1; j < 8; j++) {
      if (arr[j] < arr[i]) smaller++;
    }
    rank += smaller * FACT8[7 - i];
  }
  return rank;
}

// Phase coordinates
function getEoCoord(s: CubeState): number {
  let v = 0;
  for (let i = 0; i < 11; i++) v = (v << 1) | s.eo[i];
  return v; // 0..2047
}

function getCoCoord(s: CubeState): number {
  let v = 0;
  for (let i = 0; i < 7; i++) v = v * 3 + s.co[i];
  return v; // 0..2186
}

function getESliceCombo(s: CubeState): number {
  const present = new Array<boolean>(12);
  for (let i = 0; i < 12; i++) present[i] = s.ep[i] >= 8;
  return rankCombo4(present, 12); // 0..494
}

function getMSliceCombo(s: CubeState): number {
  // Among UD slots 0..7, which 4 hold M-slice edges {0, 2, 4, 6}?
  const present = new Array<boolean>(8);
  for (let i = 0; i < 8; i++) present[i] = (s.ep[i] & 1) === 0;
  return rankCombo4(present, 8); // 0..69
}

function getMSlicePerm(s: CubeState): number {
  // Slots 0, 2, 4, 6 hold pieces {0, 2, 4, 6} -> divide by 2
  return rankPerm4(s.ep[0] >> 1, s.ep[2] >> 1, s.ep[4] >> 1, s.ep[6] >> 1);
}

function getSSlicePerm(s: CubeState): number {
  // Slots 1, 3, 5, 7 hold pieces {1, 3, 5, 7} -> divide by 2
  return rankPerm4(s.ep[1] >> 1, s.ep[3] >> 1, s.ep[5] >> 1, s.ep[7] >> 1);
}

function getESlicePerm(s: CubeState): number {
  // Slots 8, 9, 10, 11 hold pieces {8, 9, 10, 11} -> minus 8
  return rankPerm4(s.ep[8] - 8, s.ep[9] - 8, s.ep[10] - 8, s.ep[11] - 8);
}

// ---------------------------------------------------------------------------
// Precomputed Exact BFS Pruning Tables (built once on first solve, < 15ms total)
// ---------------------------------------------------------------------------

interface PruningTables {
  p1Eo: Uint8Array;        // 2048
  p2Co: Uint8Array;        // 2187
  p2ESlice: Uint8Array;    // 495
  p3CornerToG3: Uint8Array; // 40320 (0 iff corner perm is in exact 96-element G3 subgroup)
  p3MSlice: Uint8Array;    // 70
  p4CornerId: Int16Array;  // 40320 -> 0..95 or -1
  p4CornerDist: Uint8Array; // 96
  p4MS: Uint8Array;        // 576 (M-slice x S-slice)
  p4ME: Uint8Array;        // 576 (M-slice x E-slice)
  p4SE: Uint8Array;        // 576 (S-slice x E-slice)
}

let cachedTables: PruningTables | null = null;

function buildTable(
  size: number,
  allowedMoves: number[],
  getCoord: (s: CubeState) => number,
  seedStates: CubeState[] = [solvedState()]
): Uint8Array {
  const dist = new Uint8Array(size).fill(255);
  const queue: CubeState[] = [];
  for (const seed of seedStates) {
    const c = getCoord(seed);
    if (dist[c] === 255) {
      dist[c] = 0;
      queue.push(seed);
    }
  }
  let head = 0;
  while (head < queue.length) {
    const cur = queue[head++];
    const d = dist[getCoord(cur)];
    for (let i = 0; i < allowedMoves.length; i++) {
      const next = applyMoveIdx(cur, allowedMoves[i]);
      const nc = getCoord(next);
      if (dist[nc] === 255) {
        dist[nc] = d + 1;
        queue.push(next);
      }
    }
  }
  return dist;
}

function getTables(): PruningTables {
  if (cachedTables) return cachedTables;
  initMoveEffects();

  // Phase 1: exact EO table (2048)
  const p1Eo = buildTable(2048, PHASE_MOVES[0], getEoCoord);

  // Phase 2: CO (2187) & E-slice combo (495)
  const p2Co = buildTable(2187, PHASE_MOVES[1], getCoCoord);
  const p2ESlice = buildTable(495, PHASE_MOVES[1], getESliceCombo);

  // Phase 4 corners first: discover exact 96-element G3 corner subgroup & exact distances
  const p4CornerId = new Int16Array(40320).fill(-1);
  const p4CornerDist = new Uint8Array(96).fill(255);
  const g3CornerSeeds: CubeState[] = [];
  {
    const start = solvedState();
    const startRank = rankPerm8(start.cp);
    p4CornerId[startRank] = 0;
    p4CornerDist[0] = 0;
    g3CornerSeeds.push(start);
    let head = 0;
    while (head < g3CornerSeeds.length) {
      const cur = g3CornerSeeds[head++];
      const curId = p4CornerId[rankPerm8(cur.cp)];
      const d = p4CornerDist[curId];
      for (const m of PHASE_MOVES[3]) {
        const next = applyMoveIdx(cur, m);
        const r = rankPerm8(next.cp);
        if (p4CornerId[r] === -1) {
          const nid = g3CornerSeeds.length;
          p4CornerId[r] = nid;
          p4CornerDist[nid] = d + 1;
          g3CornerSeeds.push(next);
        }
      }
    }
  }

  // Phase 3: exact distance of any corner perm to the 96-element G3 subgroup (using G2 moves)
  const p3CornerToG3 = buildTable(40320, PHASE_MOVES[2], (s) => rankPerm8(s.cp), g3CornerSeeds);
  const p3MSlice = buildTable(70, PHASE_MOVES[2], getMSliceCombo);

  // Phase 4 edge-pair tables (576 each)
  const p4MS = buildTable(576, PHASE_MOVES[3], (s) => getMSlicePerm(s) * 24 + getSSlicePerm(s));
  const p4ME = buildTable(576, PHASE_MOVES[3], (s) => getMSlicePerm(s) * 24 + getESlicePerm(s));
  const p4SE = buildTable(576, PHASE_MOVES[3], (s) => getSSlicePerm(s) * 24 + getESlicePerm(s));

  cachedTables = {
    p1Eo,
    p2Co,
    p2ESlice,
    p3CornerToG3,
    p3MSlice,
    p4CornerId,
    p4CornerDist,
    p4MS,
    p4ME,
    p4SE,
  };
  return cachedTables;
}

// ---------------------------------------------------------------------------
// Generic IDA* Search for Each Thistlethwaite Phase
// ---------------------------------------------------------------------------

function applyMoveIdxInto(src: CubeState, dst: CubeState, m: number): void {
  const eff = MOVE_EFFECTS[m];
  const sep = src.ep;
  const seo = src.eo;
  const scp = src.cp;
  const sco = src.co;
  const dep = dst.ep;
  const deo = dst.eo;
  const dcp = dst.cp;
  const dco = dst.co;
  const epPerm = eff.epPerm;
  const eoDelta = eff.eoDelta;
  const cpPerm = eff.cpPerm;
  const coDelta = eff.coDelta;

  for (let i = 0; i < 12; i++) {
    const from = epPerm[i];
    dep[i] = sep[from];
    deo[i] = seo[from] ^ eoDelta[i];
  }
  for (let i = 0; i < 8; i++) {
    const from = cpPerm[i];
    dcp[i] = scp[from];
    const v = sco[from] + coDelta[i];
    dco[i] = v >= 3 ? v - 3 : v;
  }
}

function idaStar(
  start: CubeState,
  allowedMoves: number[],
  heuristic: (s: CubeState) => number,
  isGoal: (s: CubeState) => boolean,
  maxDepth: number
): number[] | null {
  if (isGoal(start)) return [];

  // Zero-allocation state stack (one CubeState buffer per depth level)
  const stack: CubeState[] = Array.from({ length: maxDepth + 2 }, () => solvedState());
  stack[0].ep.set(start.ep);
  stack[0].eo.set(start.eo);
  stack[0].cp.set(start.cp);
  stack[0].co.set(start.co);

  const path = new Int32Array(maxDepth + 1);
  let foundLen = -1;

  const dfs = (depth: number, limit: number, lastFace: number): boolean => {
    const state = stack[depth];
    const h = heuristic(state);
    if (h === 0 && isGoal(state)) {
      foundLen = depth;
      return true;
    }
    if (depth + h > limit) return false;

    const nextState = stack[depth + 1];
    for (let i = 0; i < allowedMoves.length; i++) {
      const m = allowedMoves[i];
      const f = MOVES_18[m].faceIdx;
      // Prune consecutive moves on the same face and redundant opposite-face orderings
      if (f === lastFace) continue;
      if ((f ^ 1) === lastFace && f < lastFace) continue;

      applyMoveIdxInto(state, nextState, m);
      path[depth] = m;
      if (dfs(depth + 1, limit, f)) return true;
    }
    return false;
  };

  const h0 = heuristic(stack[0]);
  for (let limit = h0; limit <= maxDepth; limit++) {
    if (dfs(0, limit, -1)) {
      return Array.from(path.subarray(0, foundLen));
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
// Convert React 3D Cubies (arbitrary center orientation) <-> Canonical State
// ---------------------------------------------------------------------------

function extractCanonicalState(cubies: SolverCubie[]): { state: CubeState; centerRot: Mat3 } | null {
  // 1) Discover global orientation G of the 6 centers
  let cRight: Vec3 | null = null;
  let cBottom: Vec3 | null = null;
  let cFront: Vec3 | null = null;

  for (const c of cubies) {
    const manhattan = Math.abs(c.pos[0]) + Math.abs(c.pos[1]) + Math.abs(c.pos[2]);
    if (manhattan !== 1) continue;
    const keys = Object.keys(c.stickers) as FaceKey[];
    if (keys.length !== 1) continue;
    const sticker = c.stickers[keys[0]];
    if (sticker === 'right') cRight = c.pos;
    else if (sticker === 'bottom') cBottom = c.pos;
    else if (sticker === 'front') cFront = c.pos;
  }

  if (!cRight || !cBottom || !cFront) return null;

  // Center rotation matrix G has columns [cRight, cBottom, cFront]
  const centerRot: Mat3 = [
    [cRight[0], cBottom[0], cFront[0]],
    [cRight[1], cBottom[1], cFront[1]],
    [cRight[2], cBottom[2], cFront[2]],
  ];
  const invCenterRot = transposeMat3(centerRot);

  const ep = new Uint8Array(12).fill(255);
  const eo = new Uint8Array(12);
  const cp = new Uint8Array(8).fill(255);
  const co = new Uint8Array(8);

  for (const c of cubies) {
    const manhattan = Math.abs(c.pos[0]) + Math.abs(c.pos[1]) + Math.abs(c.pos[2]);
    if (manhattan === 1) continue;

    const canonPos = mulMat3Vec(invCenterRot, c.pos);
    const canonRot = mulMat3(invCenterRot, c.rot);

    if (manhattan === 2) {
      // Edge cubie: identify piece index from its original two stickers
      const stickerValues = Object.values(c.stickers) as FaceKey[];
      let piece = -1;
      for (let i = 0; i < 12; i++) {
        if (
          stickerValues.includes(EDGE_REF_FACE[i]) &&
          stickerValues.includes(EDGE_SEC_FACE[i])
        ) {
          piece = i;
          break;
        }
      }
      const slot = findEdgeSlot(canonPos);
      if (piece === -1 || slot === -1) return null;
      ep[slot] = piece;
      eo[slot] = computeEdgeOri(piece, slot, canonRot);
    } else if (manhattan === 3) {
      // Corner cubie: identify piece index from its original 3 stickers (matches CORNER_POS signs)
      const stickerSet = new Set(Object.values(c.stickers) as FaceKey[]);
      const origX = stickerSet.has('right') ? 1 : -1;
      const origY = stickerSet.has('bottom') ? 1 : -1;
      const origZ = stickerSet.has('front') ? 1 : -1;
      const piece = findCornerSlot([origX, origY, origZ]);
      const slot = findCornerSlot(canonPos);
      if (piece === -1 || slot === -1) return null;
      cp[slot] = piece;
      co[slot] = computeCornerOri(piece, slot, canonRot);
    }
  }

  for (let i = 0; i < 12; i++) if (ep[i] === 255) return null;
  for (let i = 0; i < 8; i++) if (cp[i] === 255) return null;

  return { state: { ep, eo, cp, co }, centerRot };
}

function mapCanonicalStepToWorld(step: CubeMove, centerRot: Mat3): CubeMove {
  const axisVec: Vec3 =
    step.axis === 'x' ? [1, 0, 0] : step.axis === 'y' ? [0, 1, 0] : [0, 0, 1];
  const rotVec: Vec3 = [axisVec[0] * step.dir, axisVec[1] * step.dir, axisVec[2] * step.dir];
  const layerVec: Vec3 = [axisVec[0] * step.layer, axisVec[1] * step.layer, axisVec[2] * step.layer];

  const worldRot = mulMat3Vec(centerRot, rotVec);
  const worldLayer = mulMat3Vec(centerRot, layerVec);

  if (worldRot[0] !== 0) {
    return { axis: 'x', layer: (worldLayer[0] > 0 ? 1 : -1), dir: (worldRot[0] > 0 ? 1 : -1) };
  }
  if (worldRot[1] !== 0) {
    return { axis: 'y', layer: (worldLayer[1] > 0 ? 1 : -1), dir: (worldRot[1] > 0 ? 1 : -1) };
  }
  return { axis: 'z', layer: (worldLayer[2] > 0 ? 1 : -1), dir: (worldRot[2] > 0 ? 1 : -1) };
}

// Simplify consecutive moves on the same (axis, layer) — e.g. 3 turns in same dir -> 1 opposite turn
function simplifyQuarterSteps(steps: CubeMove[]): CubeMove[] {
  const out: CubeMove[] = [];
  for (const s of steps) {
    if (out.length === 0) {
      out.push(s);
      continue;
    }
    const prev = out[out.length - 1];
    if (prev.axis === s.axis && prev.layer === s.layer) {
      if (prev.dir === -s.dir) {
        out.pop(); // cancel inverse
        continue;
      }
      // Check if we now have 3 identical quarter turns in a row -> collapse to 1 opposite turn
      if (
        out.length >= 2 &&
        out[out.length - 2].axis === s.axis &&
        out[out.length - 2].layer === s.layer &&
        out[out.length - 2].dir === s.dir
      ) {
        out.pop();
        out.pop();
        out.push({ axis: s.axis, layer: s.layer, dir: (s.dir * -1) as Dir });
        continue;
      }
    }
    out.push(s);
  }
  return out;
}

/**
 * Solves any valid 3x3 Rubik's Cube configuration using Thistlethwaite's 4-phase algorithm.
 * Returns a sequence of 90-degree world-space CubeMoves ready to animate in TechRubiksCube.
 */
export function solveCubeThistlethwaite(cubies: SolverCubie[]): CubeMove[] | null {
  const extracted = extractCanonicalState(cubies);
  if (!extracted) return null;

  const tables = getTables();
  let cur = cloneState(extracted.state);
  const allMoves: number[] = [];

  // Phase 1: G0 -> G1 (orient all 12 edges)
  const p1 = idaStar(
    cur,
    PHASE_MOVES[0],
    (s) => tables.p1Eo[getEoCoord(s)],
    (s) => tables.p1Eo[getEoCoord(s)] === 0,
    8
  );
  if (!p1) return null;
  for (const m of p1) {
    cur = applyMoveIdx(cur, m);
    allMoves.push(m);
  }

  // Phase 2: G1 -> G2 (orient all 8 corners + place E-slice edges in E-slice)
  const p2 = idaStar(
    cur,
    PHASE_MOVES[1],
    (s) => Math.max(tables.p2Co[getCoCoord(s)], tables.p2ESlice[getESliceCombo(s)]),
    (s) => tables.p2Co[getCoCoord(s)] === 0 && tables.p2ESlice[getESliceCombo(s)] === 0,
    12
  );
  if (!p2) return null;
  for (const m of p2) {
    cur = applyMoveIdx(cur, m);
    allMoves.push(m);
  }

  // Phase 3: G2 -> G3 (corners in exact 96-element G3 subgroup + M-slice edges in M-slice)
  const p3 = idaStar(
    cur,
    PHASE_MOVES[2],
    (s) => Math.max(tables.p3CornerToG3[rankPerm8(s.cp)], tables.p3MSlice[getMSliceCombo(s)]),
    (s) =>
      tables.p3CornerToG3[rankPerm8(s.cp)] === 0 &&
      tables.p3MSlice[getMSliceCombo(s)] === 0,
    15
  );
  if (!p3) return null;
  for (const m of p3) {
    cur = applyMoveIdx(cur, m);
    allMoves.push(m);
  }

  // Phase 4: G3 -> G4 (solve using only 180-degree half turns)
  const p4 = idaStar(
    cur,
    PHASE_MOVES[3],
    (s) => {
      const cid = tables.p4CornerId[rankPerm8(s.cp)];
      if (cid === -1) return 99;
      const mPerm = getMSlicePerm(s);
      const sPerm = getSSlicePerm(s);
      const ePerm = getESlicePerm(s);
      return Math.max(
        tables.p4CornerDist[cid],
        tables.p4MS[mPerm * 24 + sPerm],
        tables.p4ME[mPerm * 24 + ePerm],
        tables.p4SE[sPerm * 24 + ePerm]
      );
    },
    (s) => {
      for (let i = 0; i < 12; i++) if (s.ep[i] !== i) return false;
      for (let i = 0; i < 8; i++) if (s.cp[i] !== i) return false;
      return true;
    },
    16
  );
  if (!p4) return null;
  for (const m of p4) {
    cur = applyMoveIdx(cur, m);
    allMoves.push(m);
  }

  // Expand to 90-degree steps and map from canonical center frame back to world space
  const worldSteps: CubeMove[] = [];
  for (const m of allMoves) {
    for (const step of MOVES_18[m].singleSteps) {
      worldSteps.push(mapCanonicalStepToWorld(step, extracted.centerRot));
    }
  }

  return simplifyQuarterSteps(worldSteps);
}
