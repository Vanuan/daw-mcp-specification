import type {
  ColorAnimation,
  ColorAnimationType,
  ColorMap,
  ColorPreset,
  ColorPresetSetting,
} from './types';

export interface ColorHexInput {
  keyId: string;
  row: number;
  col: number;
  segId: number;
  localIdx: number;
}

export const COLOR_PRESETS: readonly ColorPreset[] = ['rainbow', 'wave', 'heat', 'segments', 'solid'];

export const COLOR_PRESET_DSL: Record<ColorPreset, string> = {
  rainbow: 'rainbow',
  wave: 'wave',
  heat: 'heat',
  segments: 'segments',
  solid: 'solid',
};

export const COLOR_PRESET_ALIASES: Record<string, ColorPreset> = {
  rainbow: 'rainbow',
  spectrum: 'rainbow',
  wave: 'wave',
  heat: 'heat',
  warm: 'heat',
  segments: 'segments',
  tiles: 'segments',
  solid: 'solid',
  mono: 'solid',
};

export const COLOR_ANIMATION_TYPES: readonly ColorAnimationType[] = [
  'static',
  'breathe',
  'pulse',
  'wave',
  'rainbow',
  'chase',
  'ripple',
  'text',
  'spectrum',
  'fire',
  'life',
  'boot',
];

export const COLOR_PALETTE = [
  '#ff3b30',
  '#ff9500',
  '#ffcc00',
  '#34c759',
  '#00c7be',
  '#32ade6',
  '#007aff',
  '#5856d6',
  '#af52de',
  '#ff2d55',
  '#ff9f43',
  '#f08f74',
  '#8ccda6',
  '#6cb9c5',
  '#f4f1ec',
  '#1f1f1f',
];

const SEGMENT_COLORS = ['#f08f74', '#8ccda6', '#6cb9c5', '#b79ce0'];

export function normalizeColorPreset(value: unknown): ColorPreset | null {
  const key = String(value ?? '').trim().toLowerCase();
  return COLOR_PRESET_ALIASES[key] ?? null;
}

export function colorPresetToDsl(value: unknown): string {
  const preset = normalizeColorPreset(value);
  return preset ? COLOR_PRESET_DSL[preset] : 'custom';
}

export function parseColor(value: unknown): string | null {
  const raw = String(value ?? '').trim().toLowerCase();
  const match = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/.exec(raw);
  if (!match) return null;
  const hex = match[1];
  if (hex.length === 3) {
    return `#${hex[0]}${hex[0]}${hex[1]}${hex[1]}${hex[2]}${hex[2]}`;
  }
  return `#${hex}`;
}

export function normalizeColorAnimationType(value: unknown): ColorAnimationType | null {
  const key = String(value ?? '').trim().toLowerCase();
  return (COLOR_ANIMATION_TYPES as readonly string[]).includes(key)
    ? (key as ColorAnimationType)
    : null;
}

export function normalizeAnimationSpeed(value: unknown, fallback = 1): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.round(Math.min(4, Math.max(0.25, n)) * 100) / 100;
}

export function normalizeBrightness(value: unknown, fallback = 1): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.round(Math.min(1, Math.max(0, n)) * 100) / 100;
}

export function normalizeColorAnimation(value: unknown): ColorAnimation | null {
  if (!value || typeof value !== 'object') return null;
  const source = value as { type?: unknown; speed?: unknown } & Record<string, unknown>;
  const type = normalizeColorAnimationType(source.type);
  if (!type) return null;
  const speed = normalizeAnimationSpeed(source.speed, 1);
  const out: ColorAnimation = { type, speed };
  if (type === 'text') {
    out.text = String(source.text ?? 'MISO').slice(0, 32);
    out.textMode = source.textMode === 'flash' ? 'flash' : 'marquee';
    out.fg = parseColor(source.fg) ?? '#38bdf8';
    out.bg = parseColor(source.bg) ?? '#0f172a';
    out.holdMs = normalizeDurationMs(source.holdMs, 450);
    out.fadeMs = normalizeDurationMs(source.fadeMs, 250);
  } else if (type === 'ripple') {
    out.fadeMs = normalizeDurationMs(source.fadeMs, 900);
  }
  return out;
}

function normalizeDurationMs(value: unknown, fallback: number): number {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return Math.min(10000, Math.max(50, Math.round(value)));
  }
  const text = String(value ?? '').trim().toLowerCase();
  const match = /^(\d+(?:\.\d+)?)(ms|s)?$/.exec(text);
  if (!match) return fallback;
  const amount = Number(match[1]);
  if (!Number.isFinite(amount)) return fallback;
  const ms = match[2] === 's' ? amount * 1000 : amount;
  return Math.min(10000, Math.max(50, Math.round(ms)));
}

export function formatAnimationSpeed(speed: number): string {
  return Number.isInteger(speed) ? speed.toFixed(1) : String(speed);
}

export function hslToHex(h: number, s: number, l: number): string {
  const hue = ((h % 360) + 360) % 360;
  const sat = Math.min(100, Math.max(0, s)) / 100;
  const light = Math.min(100, Math.max(0, l)) / 100;
  const c = (1 - Math.abs(2 * light - 1)) * sat;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = light - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (hue < 60) [r, g, b] = [c, x, 0];
  else if (hue < 120) [r, g, b] = [x, c, 0];
  else if (hue < 180) [r, g, b] = [0, c, x];
  else if (hue < 240) [r, g, b] = [0, x, c];
  else if (hue < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  const toHex = (v: number) =>
    Math.round((v + m) * 255)
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function hexToRgb(color: string): [number, number, number] {
  const normalized = parseColor(color) ?? '#888888';
  return [
    parseInt(normalized.slice(1, 3), 16),
    parseInt(normalized.slice(3, 5), 16),
    parseInt(normalized.slice(5, 7), 16),
  ];
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l * 100];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  return [h * 60, s * 100, l * 100];
}

function scaleRgb(r: number, g: number, b: number, factor: number): string {
  const toHex = (v: number) =>
    Math.max(0, Math.min(255, Math.round(v * factor)))
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function colorPresetFor(hexList: readonly ColorHexInput[], kind: ColorPreset): ColorMap {
  const colors: ColorMap = {};
  const count = Math.max(1, hexList.length);
  hexList.forEach((hex, index) => {
    if (kind === 'rainbow') {
      colors[hex.keyId] = hslToHex((index / count) * 360, 72, 56);
    } else if (kind === 'wave') {
      colors[hex.keyId] = hslToHex(hex.col * 26 + hex.row * 16, 70, 55);
    } else if (kind === 'heat') {
      const frac = count === 1 ? 0.5 : index / (count - 1);
      colors[hex.keyId] = hslToHex(8 + frac * 46, 88, 42 + frac * 20);
    } else if (kind === 'segments') {
      colors[hex.keyId] = SEGMENT_COLORS[hex.segId % SEGMENT_COLORS.length];
    } else {
      colors[hex.keyId] = '#ff9f43';
    }
  });
  return colors;
}

export function colorAtTime(
  baseColor: string,
  hex: ColorHexInput,
  timeSec: number,
  animation: ColorAnimation,
): string {
  const base = parseColor(baseColor) ?? '#888888';
  const speed = normalizeAnimationSpeed(animation.speed, 1);
  const phase = hex.col * 0.45 + hex.row * 0.25;
  const type: ColorAnimationType = animation.type;

  if (type === 'static') return base;

  if (type === 'rainbow') {
    return hslToHex(hex.col * 28 + hex.row * 18 + timeSec * 90 * speed, 72, 56);
  }

  const [r, g, b] = hexToRgb(base);

  if (type === 'breathe') {
    const wave = 0.5 + 0.5 * Math.sin(timeSec * Math.PI * 2 * speed + phase * 0.15);
    return scaleRgb(r, g, b, 0.45 + 0.65 * wave);
  }

  if (type === 'pulse') {
    const wave = 0.5 + 0.5 * Math.sin(timeSec * Math.PI * 4 * speed - phase * 0.25);
    return scaleRgb(r, g, b, 0.3 + 0.85 * wave * wave);
  }

  if (type === 'chase') {
    const band = (((hex.col * 0.9 + hex.row * 0.35 - timeSec * 3 * speed) % 6) + 6) % 6;
    const factor = band < 2 ? 1 : 0.22;
    return scaleRgb(r, g, b, factor);
  }

  if (type !== 'wave') return base;

  const [h, s, l] = rgbToHsl(r, g, b);
  const hueShift = 48 * Math.sin(timeSec * Math.PI * 2 * speed + hex.col * 0.55 + hex.row * 0.35);
  const lightShift = 8 * Math.sin(timeSec * Math.PI * 2 * speed * 0.5 + phase);
  return hslToHex(h + hueShift, s, Math.min(92, Math.max(8, l + lightShift)));
}

export function scaleColor(color: string, factor: number): string {
  const [r, g, b] = hexToRgb(color);
  const amount = Math.max(0, Math.min(1.5, factor));
  const toHex = (value: number) =>
    Math.max(0, Math.min(255, Math.round(value * amount)))
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function heatTrailColor(progress: number): string {
  const t = Math.max(0, Math.min(1, progress));
  if (t < 0.15) return mixColors('#ffffff', '#ffb347', t / 0.15);
  if (t < 0.5) return mixColors('#ffb347', '#ff4fa3', (t - 0.15) / 0.35);
  return mixColors('#ff4fa3', '#3b2f8f', (t - 0.5) / 0.5);
}

export function mixColors(base: string, overlay: string, amount: number): string {
  const [ar, ag, ab] = hexToRgb(base);
  const [br, bg, bb] = hexToRgb(overlay);
  const t = Math.max(0, Math.min(1, amount));
  const toHex = (from: number, to: number) =>
    Math.round(from + (to - from) * t)
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(ar, br)}${toHex(ag, bg)}${toHex(ab, bb)}`;
}

export function isValidColorPreset(value: unknown): value is ColorPreset {
  return normalizeColorPreset(value) != null;
}

export function colorPresetSettingToDsl(value: ColorPresetSetting): string {
  return colorPresetToDsl(value);
}
