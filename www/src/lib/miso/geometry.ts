import type { MisoHex, Point, Quadrant, StackConfig, StackTopology } from './types';

export const RAW_SEG: ReadonlyArray<readonly [number, number]> = [
  [0, 0], [1, 0],
  [0, 1], [1, 1], [2, 1], [3, 1],
  [-1, 2], [0, 2], [1, 2], [2, 2], [3, 2], [4, 2],
  [-2, 3], [-1, 3], [0, 3], [1, 3], [2, 3], [3, 3], [4, 3],
  [-2, 4], [-1, 4], [0, 4], [1, 4], [2, 4], [3, 4],
  [-1, 5], [0, 5], [1, 5], [2, 5],
  [1, 6], [2, 6],
];

export const SEG0: ReadonlyArray<readonly [number, number]> = RAW_SEG.map(([q, r]) => [q - 1, r - 3] as const);

export const QUAD_ORDER: readonly Quadrant[] = ['TL', 'TR', 'BL', 'BR'];

export const QUAD_NAMES: Record<Quadrant, string> = {
  TL: 'Top-Left',
  TR: 'Top-Right',
  BL: 'Bottom-Left',
  BR: 'Bottom-Right',
};

export const QUAD_COLORS: Record<Quadrant, string> = {
  TL: 'var(--seg-left)',
  TR: 'var(--seg-mid)',
  BL: 'var(--seg-right)',
  BR: 'var(--seg-lavender)',
};

const QUAD_OFFSETS: Record<number, Record<Quadrant, [number, number]>> = {
  0: { TL: [2, 3], TR: [7, 5], BL: [-1, 8], BR: [4, 10] },
  60: { TL: [-5, 0], TR: [0, 0], BL: [-9, 8], BR: [-4, 8] },
  120: { TL: [-5, -1], TR: [0, 0], BL: [-8, 5], BR: [-3, 6] },
};

export interface SegmentDef {
  id: number;
  name: string;
  prefix: string;
  dslPrefix: string;
  offset: [number, number];
  cssFill: string;
}

export const SEGMENTS_1x3: SegmentDef[] = [
  { id: 0, name: 'Left', prefix: 'L', dslPrefix: 'T0', offset: [-5, -2], cssFill: 'var(--seg-left)' },
  { id: 1, name: 'Middle', prefix: 'M', dslPrefix: 'T1', offset: [0, 0], cssFill: 'var(--seg-mid)' },
  { id: 2, name: 'Right', prefix: 'R', dslPrefix: 'T2', offset: [5, 2], cssFill: 'var(--seg-right)' },
];

export const SEGMENTS_1x4: SegmentDef[] = [
  { id: 0, name: 'Tile A', prefix: 'T0', dslPrefix: 'T0', offset: [-7, -3], cssFill: 'var(--seg-left)' },
  { id: 1, name: 'Tile B', prefix: 'T1', dslPrefix: 'T1', offset: [-2, -1], cssFill: 'var(--seg-mid)' },
  { id: 2, name: 'Tile C', prefix: 'T2', dslPrefix: 'T2', offset: [3, 1], cssFill: 'var(--seg-right)' },
  { id: 3, name: 'Tile D', prefix: 'T3', dslPrefix: 'T3', offset: [8, 3], cssFill: 'var(--seg-lavender)' },
];

const EDGE_NEIGHBORS: ReadonlyArray<readonly [number, number]> = [
  [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1], [1, 0],
];
const VERTEX_ANGLES_RAD = [30, 90, 150, 210, 270, 330].map((d) => (d * Math.PI) / 180);
const SQRT3 = Math.sqrt(3);

export function axialToXY(q: number, r: number): Point {
  return { x: SQRT3 * (q + r / 2), y: -1.5 * r };
}

export function rotatePt(x: number, y: number, rad: number): Point {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return { x: x * c - y * s, y: x * s + y * c };
}

export function rotateAxialSteps(q: number, r: number, steps: number): [number, number] {
  let x = q;
  let y = r;
  for (let i = 0; i < steps; i += 1) {
    const nx = -y;
    const ny = x + y;
    x = nx;
    y = ny;
  }
  return [x, y];
}

export function quadrantSegments(stack: StackConfig): SegmentDef[] {
  const offsets = QUAD_OFFSETS[stack.rot] ?? QUAD_OFFSETS[0];
  return QUAD_ORDER
    .filter((slot) => stack.topology !== '1x2+1' || slot !== stack.missing)
    .map((slot, index) => ({
      id: index,
      name: QUAD_NAMES[slot],
      prefix: slot,
      dslPrefix: slot,
      offset: offsets[slot],
      cssFill: QUAD_COLORS[slot],
    }));
}

export function segmentsForStack(stack: StackConfig): SegmentDef[] {
  if (stack.topology === '1x3') return SEGMENTS_1x3.map((seg) => ({ ...seg }));
  if (stack.topology === '1x4') return SEGMENTS_1x4.map((seg) => ({ ...seg }));
  return quadrantSegments(stack);
}

export function rotationPolicyForTopology(topology: StackTopology): 'strip' | 'quad' {
  return topology === '1x3' || topology === '1x4' ? 'strip' : 'quad';
}

export interface BorderEdge {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface HexGeometry {
  hexes: MisoHex[];
  hexById: Map<string, MisoHex>;
  hexByAxial: Map<string, MisoHex>;
  viewBox: string;
  borderEdges: BorderEdge[];
}

export function buildHexGeometry(stack: StackConfig, segments?: SegmentDef[]): HexGeometry {
  const segs = segments ?? segmentsForStack(stack);
  const steps = stack.rot / 60;
  const rotationPolicy = rotationPolicyForTopology(stack.topology);
  let rotRad = 0;
  if (stack.level !== 'none' && rotationPolicy === 'strip' && segs.length > 1) {
    const cLeft = axialToXY(segs[0].offset[0], segs[0].offset[1]);
    const cRight = axialToXY(segs[segs.length - 1].offset[0], segs[segs.length - 1].offset[1]);
    rotRad = -Math.atan2(cRight.y - cLeft.y, cRight.x - cLeft.x);
  }

  const hexes: MisoHex[] = [];
  const hexById = new Map<string, MisoHex>();
  const hexByAxial = new Map<string, MisoHex>();

  segs.forEach((seg) => {
    SEG0.forEach(([dq, dr], localIdx) => {
      const [rq, rr] = rotateAxialSteps(dq, dr, steps);
      const q = rq + seg.offset[0];
      const r = rr + seg.offset[1];
      const cm = axialToXY(q, r);
      const cr = rotatePt(cm.x, cm.y, rotRad);
      const verts = VERTEX_ANGLES_RAD.map((angle) => {
        const vr = rotatePt(cm.x + Math.cos(angle), cm.y + Math.sin(angle), rotRad);
        return { x: vr.x, y: -vr.y };
      });
      const hex: MisoHex = {
        keyId: `${seg.prefix}${localIdx}`,
        dslId: `${seg.dslPrefix}.${localIdx}`,
        localIdx,
        segId: seg.id,
        segName: seg.name,
        segPrefix: seg.prefix,
        segFill: seg.cssFill,
        q,
        r,
        cx: cr.x,
        cy: -cr.y,
        rotY: cr.y,
        verts,
        row: 0,
        col: 0,
      };
      hexes.push(hex);
      hexById.set(hex.keyId, hex);
      hexByAxial.set(`${q},${r}`, hex);
    });
  });

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  hexes.forEach((hex) => hex.verts.forEach((v) => {
    minX = Math.min(minX, v.x);
    maxX = Math.max(maxX, v.x);
    minY = Math.min(minY, v.y);
    maxY = Math.max(maxY, v.y);
  }));
  const pad = 0.7;
  const viewBox = `${(minX - pad).toFixed(3)} ${(minY - pad).toFixed(3)} ${(maxX - minX + pad * 2).toFixed(3)} ${(maxY - minY + pad * 2).toFixed(3)}`;

  const borderEdges: BorderEdge[] = [];
  hexes.forEach((hex) => {
    for (let i = 0; i < 6; i += 1) {
      const [dq, dr] = EDGE_NEIGHBORS[i];
      const neighbor = hexByAxial.get(`${hex.q + dq},${hex.r + dr}`);
      if (!neighbor || neighbor.segId !== hex.segId) {
        const p1 = hex.verts[i];
        const p2 = hex.verts[(i + 1) % 6];
        borderEdges.push({ x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y });
      }
    }
  });

  return { hexes, hexById, hexByAxial, viewBox, borderEdges };
}
