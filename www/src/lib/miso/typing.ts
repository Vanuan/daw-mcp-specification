import type { ColorHexInput } from './colors';
import type { AccentMap, LayerMap } from './types';

export const TYPING_LAYOUT_PRESETS = ['qwerty', 'dvorak', 'colemak', 'azerty', 'qwertz'] as const;
export type TypingLayoutPreset = (typeof TYPING_LAYOUT_PRESETS)[number];

export const TYPING_COLOR_PRESETS = ['default', 'pastel', 'ocean', 'sunset', 'mono', 'neon'] as const;
export type TypingColorPreset = (typeof TYPING_COLOR_PRESETS)[number];

export const TYPING_LAYOUT_LABELS: Record<TypingLayoutPreset, string> = {
  qwerty: 'QWERTY',
  dvorak: 'Dvorak',
  colemak: 'Colemak',
  azerty: 'AZERTY',
  qwertz: 'QWERTZ',
};

export const TYPING_COLOR_LABELS: Record<TypingColorPreset, string> = {
  default: 'Segments',
  pastel: 'Pastel',
  ocean: 'Ocean',
  sunset: 'Sunset',
  mono: 'Mono',
  neon: 'Neon',
};

/**
 * QWERTY-position -> target-position maps. Applying a layout rewrites the
 * active layer's labels in place, leaving non-letter keys (modifiers, F-keys)
 * untouched.
 */
const TYPING_LAYOUT_MAPS: Record<Exclude<TypingLayoutPreset, 'qwerty'>, Record<string, string>> = {
  dvorak: {
    Q: "'", W: ',', E: '.', R: 'P', T: 'Y', Y: 'F', U: 'G', I: 'C', O: 'R', P: 'L',
    '[': '/', ']': '=', '\\': '\\',
    A: 'A', S: 'O', D: 'E', F: 'U', G: 'I', H: 'D', J: 'H', K: 'T', L: 'N', ';': 'S', "'": '-',
    Z: ';', X: 'Q', C: 'J', V: 'K', B: 'X', N: 'B', M: 'M', ',': 'W', '.': 'V', '/': 'Z',
  },
  colemak: {
    Q: 'Q', W: 'W', E: 'F', R: 'P', T: 'G', Y: 'J', U: 'L', I: 'U', O: 'Y', P: ';',
    '[': '[', ']': ']', '\\': '\\',
    A: 'A', S: 'R', D: 'S', F: 'T', G: 'D', H: 'H', J: 'N', K: 'E', L: 'I', ';': 'O', "'": "'",
    Z: 'Z', X: 'X', C: 'C', V: 'V', B: 'B', N: 'K', M: 'M', ',': ',', '.': '.', '/': '/',
  },
  azerty: {
    Q: 'A', W: 'Z', E: 'E', R: 'R', T: 'T', Y: 'Y', U: 'U', I: 'I', O: 'O', P: 'P',
    '[': '^', ']': '$', '\\': '*',
    A: 'Q', S: 'S', D: 'D', F: 'F', G: 'G', H: 'H', J: 'J', K: 'K', L: 'L', ';': 'M', "'": 'ù',
    Z: 'W', X: 'X', C: 'C', V: 'V', B: 'B', N: 'N', M: ',', ',': ';', '.': ':', '/': '!',
  },
  qwertz: {
    Y: 'Z',
    Z: 'Y',
  },
};

/** Segment-indexed palettes applied as per-key accents for typing mode. */
const TYPING_COLOR_PALETTES: Record<Exclude<TypingColorPreset, 'default'>, string[]> = {
  pastel: ['#f8b4c4', '#b8e6cc', '#b6d8f5', '#d9c2f2'],
  ocean: ['#8fd3e8', '#74bfe0', '#5aa3d6', '#4a7fc4'],
  sunset: ['#ffb07c', '#ff8b88', '#e76fa8', '#b76cc8'],
  mono: ['#d9d6d2', '#c4c0bb', '#aea9a3', '#96908a'],
  neon: ['#ff6b6b', '#ffd93d', '#6bcb77', '#4d96ff'],
};

const TYPING_LAYOUT_ALIASES: Record<string, TypingLayoutPreset> = {
  qwerty: 'qwerty',
  default: 'qwerty',
  us: 'qwerty',
  dvorak: 'dvorak',
  colemak: 'colemak',
  azerty: 'azerty',
  qwertz: 'qwertz',
};

const TYPING_COLOR_ALIASES: Record<string, TypingColorPreset> = {
  default: 'default',
  segments: 'default',
  segment: 'default',
  tiles: 'default',
  none: 'default',
  pastel: 'pastel',
  ocean: 'ocean',
  sunset: 'sunset',
  mono: 'mono',
  neon: 'neon',
};

export function normalizeTypingLayout(value: unknown): TypingLayoutPreset | null {
  const key = String(value ?? '').trim().toLowerCase();
  return TYPING_LAYOUT_ALIASES[key] ?? null;
}

export function normalizeTypingColorPreset(value: unknown): TypingColorPreset | null {
  const key = String(value ?? '').trim().toLowerCase();
  return TYPING_COLOR_ALIASES[key] ?? null;
}

export function typingLayoutFor(layer: LayerMap, kind: unknown): LayerMap {
  const preset = normalizeTypingLayout(kind) ?? 'qwerty';
  const out: LayerMap = {};
  if (preset === 'qwerty') {
    Object.assign(out, layer);
    return out;
  }
  const map = TYPING_LAYOUT_MAPS[preset];
  Object.entries(layer).forEach(([keyId, raw]) => {
    const label = raw ?? '';
    const trimmed = label.trim();
    if (!trimmed) {
      out[keyId] = label;
      return;
    }
    const lower = /^[a-z]$/.test(trimmed);
    const probe = lower ? trimmed.toUpperCase() : trimmed;
    const mapped = map[probe];
    if (mapped == null) {
      out[keyId] = label;
      return;
    }
    out[keyId] = lower ? mapped.toLowerCase() : mapped;
  });
  return out;
}

export function typingColorPresetFor(
  hexList: readonly ColorHexInput[],
  kind: unknown,
): AccentMap {
  const preset = normalizeTypingColorPreset(kind) ?? 'default';
  const colors: AccentMap = {};
  if (preset === 'default') return colors;
  const palette = TYPING_COLOR_PALETTES[preset];
  hexList.forEach((hex) => {
    colors[hex.keyId] = palette[hex.segId % palette.length];
  });
  return colors;
}
