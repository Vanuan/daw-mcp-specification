import { hslToHex, mixColors } from './colors';

export interface EffectHex {
  keyId: string;
  q: number;
  r: number;
  row: number;
  col: number;
}

const HEX_NEIGHBORS: ReadonlyArray<readonly [number, number]> = [
  [1, 0],
  [1, -1],
  [0, -1],
  [-1, 0],
  [-1, 1],
  [0, 1],
];

export function spectrumColorFor(
  hex: { row: number; col: number },
  columns: number,
  amplitude: number,
): string {
  const t = columns <= 1 ? 0.5 : Math.max(0, Math.min(1, hex.col / (columns - 1)));
  const amp = Math.max(0, Math.min(1, amplitude));
  const hue = 190 + t * 95;
  const light = 16 + amp * 56;
  return hslToHex(hue, 78, light);
}

const FIRE_STOPS: ReadonlyArray<readonly [number, string]> = [
  [0, '#14070b'],
  [0.25, '#7c1d14'],
  [0.55, '#ff7a1a'],
  [0.8, '#ffd166'],
  [1, '#fff7cc'],
];

function fireRamp(value: number): string {
  const t = Math.max(0, Math.min(1, value));
  for (let i = 0; i < FIRE_STOPS.length - 1; i += 1) {
    const [t0, c0] = FIRE_STOPS[i];
    const [t1, c1] = FIRE_STOPS[i + 1];
    if (t <= t1) {
      const local = t1 === t0 ? 0 : (t - t0) / (t1 - t0);
      return mixColors(c0, c1, local);
    }
  }
  return FIRE_STOPS[FIRE_STOPS.length - 1][1];
}

export function fireColorAt(
  hex: { q: number; r: number; row: number; col: number },
  timeSec: number,
  speed: number,
  maxRow: number,
): string {
  const safeSpeed = Math.max(0.1, speed);
  const rowNorm = maxRow > 0 ? Math.max(0, Math.min(1, hex.row / maxRow)) : 0.5;
  const phase = timeSec * safeSpeed;
  const flicker =
    0.5 +
    0.5 *
      Math.sin(hex.col * 1.3 + hex.q * 0.7 + phase * 4.2) *
      Math.sin(hex.row * 1.1 - phase * 2.5 + hex.col * 0.4);
  const heat = Math.max(0, Math.min(1, rowNorm * 0.85 + flicker * 0.38 - 0.12));
  return fireRamp(heat);
}

export function hexLifeSeed(keys: readonly EffectHex[], cycle: number): Set<string> {
  const live = new Set<string>();
  keys.forEach((hex) => {
    const hash = Math.abs(
      Math.imul(hex.q, 73856093) ^ Math.imul(hex.r, 19349663) ^ Math.imul(cycle + 1, 83492791),
    );
    if (hash % 7 < 2 || (hex.q === 0 && hex.r === 0 && cycle === 0)) live.add(hex.keyId);
  });
  return live;
}

export function hexLifeStep(keys: readonly EffectHex[], live: ReadonlySet<string>): Set<string> {
  const byAxial = new Map(keys.map((key) => [`${key.q},${key.r}`, key.keyId]));
  const neighborCounts = new Map<string, number>();
  keys.forEach((hex) => {
    if (!live.has(hex.keyId)) return;
    HEX_NEIGHBORS.forEach(([dq, dr]) => {
      const neighborId = byAxial.get(`${hex.q + dq},${hex.r + dr}`);
      if (!neighborId) return;
      neighborCounts.set(neighborId, (neighborCounts.get(neighborId) ?? 0) + 1);
    });
  });
  const next = new Set<string>();
  keys.forEach((hex) => {
    const count = neighborCounts.get(hex.keyId) ?? 0;
    if (live.has(hex.keyId) ? count === 2 || count === 3 : count === 3) {
      next.add(hex.keyId);
    }
  });
  return next;
}
