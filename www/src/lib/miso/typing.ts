import type { ColorHexInput } from './colors';
import { keyFunctionGroup, type KeyFunctionGroup } from './key-groups';
import type { AccentMap, LayerMap, TypingColorPreset } from './types';

export type { TypingColorPreset } from './types';

export const TYPING_LAYOUT_PRESETS = ['qwerty', 'dvorak', 'colemak', 'azerty', 'qwertz'] as const;
export type TypingLayoutPreset = (typeof TYPING_LAYOUT_PRESETS)[number];

export const TYPING_COLOR_PRESETS: readonly TypingColorPreset[] = [
  'default',
  'pastel',
  'ocean',
  'sunset',
  'mono',
  'neon',
];

/**
 * Colors are resolved from most specific to least specific:
 * physical key static color > domain key static color > key function group color.
 * Presets may provide named function-group colors (a mapping function) and/or
 * static per-domain-key and per-physical-key overrides.
 */
export interface TypingColorMapping {
  groups: Partial<Record<KeyFunctionGroup, string>>;
  domainKeys?: Record<string, string>;
  physicalKeys?: Record<string, string>;
}

export interface TypingColorPresetDef {
  label: string;
  mapping: TypingColorMapping;
}

const groupColors = (
  values: Record<KeyFunctionGroup, string>,
): Partial<Record<KeyFunctionGroup, string>> => ({ ...values });

export const TYPING_COLOR_PRESET_DEFS: Record<TypingColorPreset, TypingColorPresetDef> = {
  default: { label: 'Segments', mapping: { groups: {} } },
  pastel: {
    label: 'Pastel',
    mapping: {
      groups: groupColors({
        Alpha: '#b8e6cc',
        Numbers: '#b6d8f5',
        Punctuation: '#d9c2f2',
        Modifiers: '#f8d8b4',
        Navigation: '#f8b4c4',
        Function: '#f7edb4',
        'Media / Blank': '#e2ddd6',
      }),
    },
  },
  ocean: {
    label: 'Ocean',
    mapping: {
      groups: groupColors({
        Alpha: '#74bfe0',
        Numbers: '#5aa3d6',
        Punctuation: '#8fd3e8',
        Modifiers: '#4a7fc4',
        Navigation: '#63a4c9',
        Function: '#7fc9d9',
        'Media / Blank': '#8fa6b8',
      }),
    },
  },
  sunset: {
    label: 'Sunset',
    mapping: {
      groups: groupColors({
        Alpha: '#ff8b88',
        Numbers: '#ffb07c',
        Punctuation: '#e76fa8',
        Modifiers: '#b76cc8',
        Navigation: '#ff9f6e',
        Function: '#f28bb3',
        'Media / Blank': '#c8a6b8',
      }),
    },
  },
  mono: {
    label: 'Mono',
    mapping: {
      groups: groupColors({
        Alpha: '#d9d6d2',
        Numbers: '#c4c0bb',
        Punctuation: '#b0aaa4',
        Modifiers: '#96908a',
        Navigation: '#ccc7c1',
        Function: '#bdb8b2',
        'Media / Blank': '#e2dfdb',
      }),
    },
  },
  neon: {
    label: 'Neon',
    mapping: {
      groups: groupColors({
        Alpha: '#6bcb77',
        Numbers: '#4d96ff',
        Punctuation: '#ffd93d',
        Modifiers: '#ff6b6b',
        Navigation: '#c77dff',
        Function: '#00d4ff',
        'Media / Blank': '#ff9f1c',
      }),
    },
  },
};

export const TYPING_LAYOUT_LABELS: Record<TypingLayoutPreset, string> = {
  qwerty: 'QWERTY',
  dvorak: 'Dvorak',
  colemak: 'Colemak',
  azerty: 'AZERTY',
  qwertz: 'QWERTZ',
};

export const TYPING_COLOR_LABELS = Object.fromEntries(
  TYPING_COLOR_PRESETS.map((preset) => [preset, TYPING_COLOR_PRESET_DEFS[preset].label]),
) as Record<TypingColorPreset, string>;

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

export function typingColorMappingFor(kind: unknown): TypingColorMapping | null {
  const preset = normalizeTypingColorPreset(kind);
  return preset ? TYPING_COLOR_PRESET_DEFS[preset].mapping : null;
}

export function typingColorPresetToDsl(value: unknown): string {
  const preset = normalizeTypingColorPreset(value);
  if (!preset) return 'custom';
  return preset === 'default' ? 'segments' : preset;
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

export function resolveTypingKeyColor(
  mapping: TypingColorMapping | null | undefined,
  keyId: string,
  domainKey: unknown,
): string | null {
  if (!mapping) return null;
  const physical = mapping.physicalKeys?.[keyId];
  if (physical) return physical;
  const label = String(domainKey ?? '').trim();
  if (label) {
    const domain = mapping.domainKeys?.[label];
    if (domain) return domain;
  }
  const group = keyFunctionGroup(label);
  if (group) {
    const color = mapping.groups[group];
    if (color) return color;
  }
  return null;
}

export function typingColorPresetFor(
  hexList: readonly ColorHexInput[],
  labels: Record<string, string> | ((hex: ColorHexInput) => string),
  kind: unknown,
): AccentMap {
  const mapping = typingColorMappingFor(kind);
  const colors: AccentMap = {};
  if (!mapping) return colors;
  const labelOf = typeof labels === 'function' ? labels : (hex: ColorHexInput) => labels[hex.keyId] || '';
  hexList.forEach((hex) => {
    const color = resolveTypingKeyColor(mapping, hex.keyId, labelOf(hex));
    if (color) colors[hex.keyId] = color;
  });
  return colors;
}
