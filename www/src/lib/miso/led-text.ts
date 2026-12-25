import { parseColor } from './colors';
import type { HexFont } from './font-dsl';

export interface PixelGridKey {
  id: string;
  q: number;
  r: number;
}

export interface RasterTextKey {
  id: string;
  cx: number;
  cy: number;
}

export interface PixelGrid {
  grid: Array<Array<string | null>>;
  width: number;
  height: number;
}

export interface LedTextFramePixel {
  id: string;
  r: number;
  g: number;
  b: number;
}

export interface SampleTextOptions {
  mode?: 'marquee' | 'flash';
  speed?: number;
  smooth?: boolean;
  antialias?: boolean;
  fg?: string;
  bg?: string;
  brightness?: number;
  holdMs?: number;
  fadeMs?: number;
}

export const MISO_HEX_FONT = {
  height: 5,
  tracking: 1,
  glyphs: {
    ' ': ['00', '00', '00', '00', '00'],
    A: ['010', '101', '111', '101', '101'],
    B: ['110', '101', '110', '101', '110'],
    C: ['011', '100', '100', '100', '011'],
    D: ['110', '101', '101', '101', '110'],
    E: ['111', '100', '110', '100', '111'],
    F: ['111', '100', '110', '100', '100'],
    G: ['011', '100', '101', '101', '011'],
    H: ['101', '101', '111', '101', '101'],
    I: ['111', '010', '010', '010', '111'],
    J: ['001', '001', '001', '101', '010'],
    K: ['101', '110', '100', '110', '101'],
    L: ['100', '100', '100', '100', '111'],
    M: ['10001', '11011', '10101', '10001', '10001'],
    N: ['1001', '1101', '1011', '1001', '1001'],
    O: ['0110', '1001', '1001', '1001', '0110'],
    P: ['110', '101', '110', '100', '100'],
    Q: ['0110', '1001', '1001', '1011', '0111'],
    R: ['110', '101', '110', '101', '101'],
    S: ['0111', '1000', '0110', '0001', '1110'],
    T: ['111', '010', '010', '010', '010'],
    U: ['101', '101', '101', '101', '111'],
    V: ['101', '101', '101', '010', '010'],
    W: ['10001', '10001', '10101', '11011', '10001'],
    X: ['101', '101', '010', '101', '101'],
    Y: ['101', '101', '010', '010', '010'],
    Z: ['111', '001', '010', '100', '111'],
    '0': ['111', '101', '101', '101', '111'],
    '1': ['010', '110', '010', '010', '111'],
    '2': ['111', '001', '111', '100', '111'],
    '3': ['111', '001', '111', '001', '111'],
    '4': ['101', '101', '111', '001', '001'],
    '5': ['111', '100', '111', '001', '111'],
    '6': ['111', '100', '111', '101', '111'],
    '7': ['111', '001', '010', '010', '010'],
    '8': ['111', '101', '111', '101', '111'],
    '9': ['111', '101', '111', '001', '111'],
    '!': ['1', '1', '1', '0', '1'],
    ':': ['0', '1', '0', '1', '0'],
    '-': ['000', '000', '111', '000', '000'],
    '.': ['0', '0', '0', '0', '1'],
  } as Record<string, string[]>,
};

/** Axial (q, r) -> odd-r offset (col, row) for hex-as-pixel layout. */
export function axialToOffset(q: number, r: number): { col: number; row: number } {
  const col = q + Math.floor((r - (r & 1)) / 2);
  return { col, row: r };
}

export function buildPixelGrid(keys: readonly PixelGridKey[]): PixelGrid {
  if (!keys.length) return { grid: [], width: 0, height: 0 };
  const pts = keys.map((key) => ({ id: key.id, ...axialToOffset(key.q, key.r) }));
  const minCol = Math.min(...pts.map((p) => p.col));
  const maxCol = Math.max(...pts.map((p) => p.col));
  const minRow = Math.min(...pts.map((p) => p.row));
  const maxRow = Math.max(...pts.map((p) => p.row));
  const width = maxCol - minCol + 1;
  const height = maxRow - minRow + 1;
  const grid: Array<Array<string | null>> = Array.from({ length: height }, () =>
    Array(width).fill(null),
  );
  for (const p of pts) {
    grid[p.row - minRow][p.col - minCol] = p.id;
  }
  return { grid, width, height };
}

export interface CompiledTextTape {
  rows: number[][];
  width: number;
  height: number;
}

export function compileTextTape(
  text: string,
  font: typeof MISO_HEX_FONT = MISO_HEX_FONT,
): CompiledTextTape {
  const rows: number[][] = Array.from({ length: font.height }, () => []);
  const chars = text.toUpperCase().split('');

  for (let i = 0; i < chars.length; i += 1) {
    const glyph = font.glyphs[chars[i]] ?? font.glyphs[' '];
    for (let r = 0; r < font.height; r += 1) {
      for (const bit of glyph[r] ?? '') rows[r].push(bit === '1' ? 1 : 0);
      if (i < chars.length - 1) {
        for (let t = 0; t < font.tracking; t += 1) rows[r].push(0);
      }
    }
  }
  return { rows, width: rows[0]?.length ?? 0, height: font.height };
}

function hexToRgb(hex: string): [number, number, number] {
  const normalized = parseColor(hex) ?? '#000000';
  return [
    parseInt(normalized.slice(1, 3), 16),
    parseInt(normalized.slice(3, 5), 16),
    parseInt(normalized.slice(5, 7), 16),
  ];
}

function lerpColor(bg: [number, number, number], fg: [number, number, number], t: number): [number, number, number] {
  return [
    Math.round(bg[0] + (fg[0] - bg[0]) * t),
    Math.round(bg[1] + (fg[1] - bg[1]) * t),
    Math.round(bg[2] + (fg[2] - bg[2]) * t),
  ];
}

export function sampleTextFrame(
  board: PixelGrid,
  text: string,
  elapsedMs: number,
  opts: SampleTextOptions = {},
): LedTextFramePixel[] {
  const {
    mode = 'marquee',
    speed = 1,
    smooth = false,
    fg = '#38bdf8',
    bg = '#0f172a',
    brightness = 1,
    holdMs = 450,
    fadeMs = 250,
  } = opts;
  const safeSpeed = Math.max(0.1, speed);
  const fgRgb = hexToRgb(fg);
  const bgRgb = hexToRgb(bg);
  const frame: LedTextFramePixel[] = [];
  const yOffset = Math.floor((board.height - MISO_HEX_FONT.height) / 2);
  const push = (id: string, color: [number, number, number]) => {
    frame.push({
      id,
      r: Math.round(color[0] * brightness),
      g: Math.round(color[1] * brightness),
      b: Math.round(color[2] * brightness),
    });
  };

  if (mode === 'flash') {
    const chars = text.toUpperCase().split('');
    const safeChars = chars.length ? chars : [' '];
    const cycleMs = (holdMs + fadeMs) / safeSpeed;
    const idx = Math.floor(elapsedMs / cycleMs) % safeChars.length;
    const localMs = elapsedMs % cycleMs;
    const holdAtSpeed = holdMs / safeSpeed;
    const fadeAtSpeed = Math.max(1, fadeMs / safeSpeed);
    const envelope = localMs < holdAtSpeed
      ? 1
      : Math.max(0, 1 - (localMs - holdAtSpeed) / fadeAtSpeed);

    const glyph = MISO_HEX_FONT.glyphs[safeChars[idx]] ?? MISO_HEX_FONT.glyphs[' '];
    const glyphWidth = glyph[0]?.length ?? 0;
    const xOffset = Math.floor((board.width - glyphWidth) / 2);

    for (let row = 0; row < board.height; row += 1) {
      for (let col = 0; col < board.width; col += 1) {
        const id = board.grid[row]?.[col];
        if (!id) continue;
        const gr = row - yOffset;
        const gc = col - xOffset;
        const on = gr >= 0 && gr < MISO_HEX_FONT.height && gc >= 0 && gc < glyphWidth && glyph[gr]?.[gc] === '1';
        push(id, lerpColor(bgRgb, fgRgb, on ? envelope : 0));
      }
    }
    return frame;
  }

  const tape = compileTextTape(text);
  const totalSpan = Math.max(1, tape.width + board.width);
  const colsPerSec = 4.5 * safeSpeed;
  const scrollPos = ((elapsedMs / 1000) * colsPerSec) % totalSpan;
  const baseCol = Math.floor(scrollPos);
  const frac = scrollPos - baseCol;

  const sampleBit = (tapeCol: number, tapeRow: number) => {
    if (tapeRow < 0 || tapeRow >= tape.height || tapeCol < 0 || tapeCol >= tape.width) return 0;
    return tape.rows[tapeRow][tapeCol] ?? 0;
  };

  for (let row = 0; row < board.height; row += 1) {
    for (let col = 0; col < board.width; col += 1) {
      const id = board.grid[row]?.[col];
      if (!id) continue;
      const tr = row - yOffset;
      const tc = col + baseCol - board.width;
      const val = smooth
        ? sampleBit(tc, tr) * (1 - frac) + sampleBit(tc + 1, tr) * frac
        : sampleBit(tc, tr);
      push(id, lerpColor(bgRgb, fgRgb, val));
    }
  }
  return frame;
}

export interface WeightedTape {
  rows: number[][];
  width: number;
  height: number;
}

export function compileWeightedTape(text: string, font: HexFont): WeightedTape {
  const rows: number[][] = Array.from({ length: font.height }, () => []);
  const chars = text.toUpperCase().split('');
  chars.forEach((ch, index) => {
    const glyph = font.glyphs[ch] ?? font.glyphs[' '];
    const width = glyph?.width ?? 0;
    for (let r = 0; r < font.height; r += 1) {
      const row = glyph?.rows[r] ?? [];
      for (let c = 0; c < width; c += 1) rows[r].push(row[c] ?? 0);
      if (index < chars.length - 1) {
        for (let t = 0; t < font.tracking; t += 1) rows[r].push(0);
      }
    }
  });
  return { rows, width: rows[0]?.length ?? 0, height: font.height };
}

export function sampleWeightedTextFrame(
  board: PixelGrid,
  text: string,
  elapsedMs: number,
  opts: SampleTextOptions,
  font: HexFont,
): LedTextFramePixel[] {
  const {
    mode = 'marquee',
    speed = 1,
    smooth = true,
    fg = '#38bdf8',
    bg = '#0f172a',
    brightness = 1,
    holdMs = 450,
    fadeMs = 250,
  } = opts;
  const safeSpeed = Math.max(0.1, speed);
  const fgRgb = hexToRgb(fg);
  const bgRgb = hexToRgb(bg);
  const frame: LedTextFramePixel[] = [];
  const yOffset = Math.floor((board.height - font.height) / 2);
  const push = (id: string, color: [number, number, number]) => {
    frame.push({
      id,
      r: Math.round(color[0] * brightness),
      g: Math.round(color[1] * brightness),
      b: Math.round(color[2] * brightness),
    });
  };

  if (mode === 'flash') {
    const chars = (text || 'MISO').toUpperCase().split('');
    const safeChars = chars.length ? chars : [' '];
    const cycleMs = (holdMs + fadeMs) / safeSpeed;
    const idx = Math.floor(elapsedMs / cycleMs) % safeChars.length;
    const localMs = elapsedMs % cycleMs;
    const holdAtSpeed = holdMs / safeSpeed;
    const fadeAtSpeed = Math.max(1, fadeMs / safeSpeed);
    const envelope = localMs < holdAtSpeed ? 1 : Math.max(0, 1 - (localMs - holdAtSpeed) / fadeAtSpeed);
    const glyph = font.glyphs[safeChars[idx]] ?? font.glyphs[' '];
    const glyphWidth = glyph?.width ?? 0;
    const xOffset = Math.floor((board.width - glyphWidth) / 2);

    for (let row = 0; row < board.height; row += 1) {
      for (let col = 0; col < board.width; col += 1) {
        const id = board.grid[row]?.[col];
        if (!id) continue;
        const gr = row - yOffset;
        const gc = col - xOffset;
        const weight =
          gr >= 0 && gr < font.height && gc >= 0 && gc < glyphWidth
            ? (glyph?.rows[gr]?.[gc] ?? 0)
            : 0;
        push(id, lerpColor(bgRgb, fgRgb, weight * envelope));
      }
    }
    return frame;
  }

  const tape = compileWeightedTape(text || 'MISO', font);
  const totalSpan = Math.max(1, tape.width + board.width);
  const colsPerSec = 4.5 * safeSpeed;
  const scrollPos = ((elapsedMs / 1000) * colsPerSec) % totalSpan;
  const baseCol = Math.floor(scrollPos);
  const frac = scrollPos - baseCol;
  const sampleWeight = (tapeCol: number, tapeRow: number): number => {
    if (tapeRow < 0 || tapeRow >= tape.height || tapeCol < 0 || tapeCol >= tape.width) return 0;
    return tape.rows[tapeRow]?.[tapeCol] ?? 0;
  };

  for (let row = 0; row < board.height; row += 1) {
    for (let col = 0; col < board.width; col += 1) {
      const id = board.grid[row]?.[col];
      if (!id) continue;
      const tr = row - yOffset;
      const tc = col + baseCol - board.width;
      const weight = smooth
        ? sampleWeight(tc, tr) * (1 - frac) + sampleWeight(tc + 1, tr) * frac
        : sampleWeight(tc, tr);
      push(id, lerpColor(bgRgb, fgRgb, weight));
    }
  }
  return frame;
}

interface RasterGlyph {
  image: ImageData;
  width: number;
  height: number;
  textWidth: number;
}

const rasterTapeCache = new Map<string, RasterGlyph | null>();
const rasterGlyphCache = new Map<string, RasterGlyph | null>();
const AREA_SCALE = 18;
const AREA_PAD_UNITS = 1.2;
const AREA_FONT_EM_UNITS = 18;
const HEX_COL_SPACING = Math.sqrt(3);

function canUseCanvas(): boolean {
  return typeof document !== 'undefined' && typeof document.createElement === 'function';
}

function rasterFont(fontPx: number): string {
  return `700 ${fontPx}px "DejaVu Sans", "Liberation Sans", "Helvetica Neue", Arial, sans-serif`;
}

function createRasterCanvas(
  width: number,
  height: number,
): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } | null {
  if (!canUseCanvas()) return null;
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.ceil(width));
  canvas.height = Math.max(1, Math.ceil(height));
  const ctx = canvas.getContext('2d');
  return ctx ? { canvas, ctx } : null;
}

function buildHexSampleOffsets(radius: number, steps: number): Array<[number, number]> {
  const offsets: Array<[number, number]> = [];
  const halfWidth = (Math.sqrt(3) / 2) * radius;
  for (let iy = 0; iy < steps; iy += 1) {
    for (let ix = 0; ix < steps; ix += 1) {
      const x = (((ix + 0.5) / steps) * 2 - 1) * halfWidth;
      const y = (((iy + 0.5) / steps) * 2 - 1) * radius;
      if (Math.abs(y) <= radius - Math.abs(x) / Math.sqrt(3)) offsets.push([x, y]);
    }
  }
  return offsets;
}

// Area-sampling mask: points inside a pointy-top hex of radius 0.92 units.
const HEX_SAMPLE_OFFSETS = buildHexSampleOffsets(0.92, 8);

function drawCenteredText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  centerY: number,
  fontPx: number,
  align: CanvasTextAlign,
): void {
  const metrics = ctx.measureText(text);
  const ascent =
    Number.isFinite(metrics.actualBoundingBoxAscent) && metrics.actualBoundingBoxAscent > 0
      ? metrics.actualBoundingBoxAscent
      : fontPx * 0.72;
  const descent =
    Number.isFinite(metrics.actualBoundingBoxDescent) && metrics.actualBoundingBoxDescent > 0
      ? metrics.actualBoundingBoxDescent
      : fontPx * 0.22;
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = align;
  ctx.fillStyle = '#ffffff';
  ctx.fillText(text, x, centerY + (ascent - descent) / 2);
}

function buildMarqueeTape(
  text: string,
  widthPx: number,
  heightPx: number,
  fontPx: number,
): RasterGlyph | null {
  const key = `tape|${text}|${widthPx}|${heightPx}|${fontPx}`;
  if (rasterTapeCache.has(key)) return rasterTapeCache.get(key) ?? null;
  const measured = createRasterCanvas(1, 1);
  if (!measured) {
    rasterTapeCache.set(key, null);
    return null;
  }
  const font = rasterFont(fontPx);
  measured.ctx.font = font;
  const safeText = text || ' ';
  const textWidth = Math.max(1, measured.ctx.measureText(safeText).width);
  const draw = createRasterCanvas(widthPx + textWidth + 2, heightPx);
  if (!draw) {
    rasterTapeCache.set(key, null);
    return null;
  }
  draw.ctx.font = font;
  drawCenteredText(draw.ctx, safeText, widthPx, heightPx / 2, fontPx, 'left');
  const image = draw.ctx.getImageData(0, 0, draw.canvas.width, draw.canvas.height);
  const result = { image, width: draw.canvas.width, height: draw.canvas.height, textWidth };
  rasterTapeCache.set(key, result);
  return result;
}

function buildFlashGlyph(
  char: string,
  widthPx: number,
  heightPx: number,
  fontPx: number,
): RasterGlyph | null {
  const key = `glyph|${char}|${widthPx}|${heightPx}|${fontPx}`;
  if (rasterGlyphCache.has(key)) return rasterGlyphCache.get(key) ?? null;
  const draw = createRasterCanvas(widthPx, heightPx);
  if (!draw) {
    rasterGlyphCache.set(key, null);
    return null;
  }
  const font = rasterFont(fontPx);
  draw.ctx.font = font;
  drawCenteredText(draw.ctx, char || ' ', widthPx / 2, heightPx / 2, fontPx, 'center');
  const image = draw.ctx.getImageData(0, 0, draw.canvas.width, draw.canvas.height);
  const result = { image, width: draw.canvas.width, height: draw.canvas.height, textWidth: widthPx };
  rasterGlyphCache.set(key, result);
  return result;
}

function sampleHexCoverage(
  image: ImageData,
  baseX: number,
  baseY: number,
  scale: number,
): number {
  let sum = 0;
  let count = 0;
  for (const [ox, oy] of HEX_SAMPLE_OFFSETS) {
    const px = Math.round(baseX + ox * scale);
    const py = Math.round(baseY + oy * scale);
    if (px < 0 || py < 0 || px >= image.width || py >= image.height) continue;
    const idx = (py * image.width + px) * 4;
    sum += (image.data[idx + 3] ?? 0) / 255;
    count += 1;
  }
  return count ? sum / count : 0;
}

function areaGamma(coverage: number): number {
  const normalized = Math.max(0, Math.min(1, (coverage - 0.03) / 0.85));
  return Math.pow(normalized, 0.85);
}

export function sampleRasterTextFrame(
  keys: readonly RasterTextKey[],
  text: string,
  elapsedMs: number,
  opts: SampleTextOptions = {},
): LedTextFramePixel[] | null {
  if (opts.antialias === false || !keys.length || !canUseCanvas()) return null;
  const {
    mode = 'marquee',
    speed = 1,
    fg = '#38bdf8',
    bg = '#0f172a',
    brightness = 1,
    holdMs = 450,
    fadeMs = 250,
  } = opts;
  const minX = Math.min(...keys.map((k) => k.cx)) - AREA_PAD_UNITS;
  const maxX = Math.max(...keys.map((k) => k.cx)) + AREA_PAD_UNITS;
  const minY = Math.min(...keys.map((k) => k.cy)) - AREA_PAD_UNITS;
  const maxY = Math.max(...keys.map((k) => k.cy)) + AREA_PAD_UNITS;
  const widthPx = Math.max(1, Math.ceil((maxX - minX) * AREA_SCALE));
  const heightPx = Math.max(1, Math.ceil((maxY - minY) * AREA_SCALE));
  const fontPx = Math.max(12, Math.round(AREA_FONT_EM_UNITS * AREA_SCALE));
  const fgRgb = hexToRgb(fg);
  const bgRgb = hexToRgb(bg);
  const safeSpeed = Math.max(0.1, speed);
  const frame: LedTextFramePixel[] = [];
  const push = (id: string, color: [number, number, number]) => {
    frame.push({
      id,
      r: Math.round(color[0] * brightness),
      g: Math.round(color[1] * brightness),
      b: Math.round(color[2] * brightness),
    });
  };

  if (mode === 'flash') {
    const chars = (text || 'MISO').toUpperCase().split('');
    const safeChars = chars.length ? chars : [' '];
    const cycleMs = (holdMs + fadeMs) / safeSpeed;
    const idx = Math.floor(elapsedMs / cycleMs) % safeChars.length;
    const localMs = elapsedMs % cycleMs;
    const holdAtSpeed = holdMs / safeSpeed;
    const fadeAtSpeed = Math.max(1, fadeMs / safeSpeed);
    const envelope = localMs < holdAtSpeed ? 1 : Math.max(0, 1 - (localMs - holdAtSpeed) / fadeAtSpeed);
    const glyph = buildFlashGlyph(safeChars[idx], widthPx, heightPx, fontPx);
    if (!glyph) return null;
    keys.forEach((key) => {
      const localX = (key.cx - minX) * AREA_SCALE;
      const localY = (key.cy - minY) * AREA_SCALE;
      const coverage = sampleHexCoverage(glyph.image, localX, localY, AREA_SCALE);
      push(key.id, lerpColor(bgRgb, fgRgb, areaGamma(coverage) * envelope));
    });
    return frame;
  }

  const tape = buildMarqueeTape((text || 'MISO').toUpperCase(), widthPx, heightPx, fontPx);
  if (!tape) return null;
  const totalWidthPx = Math.max(1, widthPx + tape.textWidth);
  const scrollPx =
    ((elapsedMs / 1000) * 4.5 * HEX_COL_SPACING * AREA_SCALE * safeSpeed) % totalWidthPx;
  keys.forEach((key) => {
    const localX = (key.cx - minX) * AREA_SCALE;
    const localY = (key.cy - minY) * AREA_SCALE;
    const coverage = sampleHexCoverage(tape.image, localX + scrollPx, localY, AREA_SCALE);
    push(key.id, lerpColor(bgRgb, fgRgb, areaGamma(coverage)));
  });
  return frame;
}
