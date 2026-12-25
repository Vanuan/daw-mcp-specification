import {
  colorPresetToDsl,
  formatAnimationSpeed,
  normalizeColorAnimation,
  parseColor,
} from './colors';
import { musicPresetToDsl, normalizeMusicPreset, noteNameFromMidi } from './notes';
import { stackDirective } from './stack';
import { normalizeTuning } from './tuning';
import type {
  Action,
  ColorAnimation,
  ColorPresetSetting,
  Domain,
  MappingTarget,
  MusicPresetSetting,
  StackConfig,
  StackTopology,
  Tuning,
} from './types';

export interface DslMeta {
  mode: Action | null;
  domain: MappingTarget | null;
  presetRaw: string | null;
  tuning: Tuning | null;
  animation: ColorAnimation | null;
  unified: boolean;
  warnings: string[];
}

export function parseMetaHeaders(text: string): DslMeta {
  const meta: DslMeta = {
    mode: null,
    domain: null,
    presetRaw: null,
    tuning: null,
    animation: null,
    unified: false,
    warnings: [],
  };
  const lines = text.split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const stripped = line.replace(/\s+#.*$/, '').trim();
    if (!stripped) continue;
    if (/^@layer\b/i.test(stripped)) break;
    const match = /^@(\w+)\b(.*)$/.exec(stripped);
    if (!match) {
      if (stripped.includes('=')) break;
      continue;
    }
    const key = match[1].toLowerCase();
    const value = match[2].trim();
    if (key === 'mode') {
      meta.unified = true;
      const v = value.toLowerCase();
      if (v === 'play' || v === 'remap') meta.mode = v;
      else meta.warnings.push(`@mode: Unsupported mode "${value}"; use play or remap.`);
    } else if (key === 'domain' || key === 'mapping') {
      if (key === 'domain') meta.unified = true;
      const v = value.toLowerCase();
      if (v === 'qwerty') meta.domain = 'qwerty';
      else if (v === 'music' || v === 'notes') meta.domain = 'notes';
      else if (v === 'colors' || v === 'color' || v === 'led') meta.domain = 'colors';
      else meta.warnings.push(`@${key}: Unsupported domain "${value}"; use music, qwerty, or colors.`);
    } else if (key === 'preset') {
      meta.unified = true;
      meta.presetRaw = value.toLowerCase();
    } else if (key === 'tuning') {
      meta.unified = true;
      const n = normalizeTuning(value);
      if (n != null) meta.tuning = n;
      else meta.warnings.push(`@tuning: Unsupported tuning "${value}"; use 12edo, 19edo, 22edo, 31edo, or 53edo.`);
    } else if (key === 'animation') {
      meta.unified = true;
      const tokens = value.split(/\s+/).filter(Boolean);
      const type = tokens.shift()?.toLowerCase() ?? '';
      const speedToken = tokens.find((token) => token.toLowerCase().startsWith('speed='));
      const speed = speedToken ? speedToken.slice(speedToken.indexOf('=') + 1) : undefined;
      const animation = normalizeColorAnimation({ type, speed });
      if (animation) meta.animation = animation;
      else meta.warnings.push(`@animation: Unsupported animation "${value}"; use static, breathe, pulse, wave, rainbow, or chase.`);
    }
  }
  return meta;
}

export function parseMappingHeader(text: string): MappingTarget | null {
  const lines = text.split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const match = /^@(?:mapping|domain)\b\s+(qwerty|notes|music|colors?|led)\b/i.exec(line);
    if (match) {
      const value = match[1].toLowerCase();
      if (value === 'qwerty') return 'qwerty';
      if (value === 'colors' || value === 'color' || value === 'led') return 'colors';
      return 'notes';
    }
    if (/^@(?:layer)\b/i.test(line) || line.includes('=')) break;
  }
  return null;
}

export interface KeyReferenceLookup {
  axial: { get(key: string): { keyId: string } | undefined };
  keyIds: { has(keyId: string): boolean };
}

export interface KeyReferenceResult {
  keyId?: string;
  error?: string;
}

export function resolveKeyReference(
  lhs: string,
  stack: StackConfig,
  lookup: KeyReferenceLookup,
): KeyReferenceResult {
  const axialMatch = /^\(\s*(-?\d+)\s*,\s*(-?\d+)\s*\)$/.exec(lhs);
  if (axialMatch) {
    const hex = lookup.axial.get(`${axialMatch[1]},${axialMatch[2]}`);
    if (!hex) return { error: `No key at axial (${axialMatch[1]},${axialMatch[2]}) in @stack ${stack.topology}.` };
    return { keyId: hex.keyId };
  }

  let prefix = '';
  let digits = '';
  const dotted = /^([A-Za-z]+\d*)\.(\d{1,2})$/.exec(lhs);
  if (dotted) {
    prefix = dotted[1].toUpperCase();
    digits = dotted[2];
  } else {
    const bare = /^(TL|TR|BL|BR|T[0-3]|L|M|R)(\d{1,2})$/i.exec(lhs);
    if (bare) {
      prefix = bare[1].toUpperCase();
      digits = bare[2];
    }
  }
  if (!prefix || !digits) return { error: `Unknown key "${lhs}".` };
  const idx = Number(digits);
  if (!Number.isInteger(idx) || idx < 0 || idx > 30) {
    return { error: `Tile index ${digits} is out of range 0–30.` };
  }

  const mapping: Record<StackTopology, Record<string, string>> = {
    '1x3': { T0: 'L', T1: 'M', T2: 'R', L: 'L', M: 'M', R: 'R' },
    '1x4': { T0: 'T0', T1: 'T1', T2: 'T2', T3: 'T3' },
    '2x2': { TL: 'TL', TR: 'TR', BL: 'BL', BR: 'BR' },
    '1x2+1': { TL: 'TL', TR: 'TR', BL: 'BL', BR: 'BR' },
  };
  const internalPrefix = mapping[stack.topology][prefix];
  if (!internalPrefix) {
    if (['L', 'M', 'R'].includes(prefix)) {
      return { error: `Legacy alias ${prefix} is only available for @stack 1x3.` };
    }
    if (stack.topology === '1x2+1' && ['TL', 'TR', 'BL', 'BR'].includes(prefix)) {
      return { error: `Tile ${prefix} is not present in this stack (missing=${stack.missing}).` };
    }
    return { error: `Tile ${prefix} is not available in @stack ${stack.topology}.` };
  }
  if (stack.topology === '1x2+1' && prefix === stack.missing) {
    return { error: `Tile ${prefix} is not present in this stack (missing=${stack.missing}).` };
  }
  const keyId = `${internalPrefix}${idx}`;
  if (!lookup.keyIds.has(keyId)) {
    return { error: `Tile ${prefix} is not present in @stack ${stack.topology}.` };
  }
  return { keyId };
}

export interface DslHexRef {
  keyId: string;
  dslId: string;
}

export interface SerializeLayerInput {
  layerIdx: number;
  name: string;
  map: Record<string, string>;
  accents: Record<string, string>;
  hexes: readonly DslHexRef[];
  defaultLayer0: Record<string, string>;
  diffOnly: boolean;
}

export function serializeDslLayer(input: SerializeLayerInput): string {
  const { layerIdx, name, map, accents, hexes, defaultLayer0, diffOnly } = input;
  const out = [`@layer ${name}`];
  let count = 0;

  hexes.forEach((hex) => {
    const id = hex.keyId;
    const val = (map[id] || '').trim();
    const color = accents[id] || '';
    const defVal = layerIdx === 0 ? (defaultLayer0[id] || '') : '';
    if (diffOnly && layerIdx === 0) {
      if (val === defVal && !color) return;
    } else if (diffOnly && layerIdx > 0) {
      if (!val && !color) return;
    } else if (!val && !color) {
      if (defVal) {
        out.push(`${hex.dslId} = _`);
        count += 1;
      }
      return;
    }
    const lbl = val || '_';
    out.push(`${hex.dslId} = ${lbl}${color ? ` ${color}` : ''}`);
    count += 1;
  });
  if (count === 0) out.push(diffOnly ? '# (no differences from default)' : '# (empty layer)');
  return out.join('\n');
}

export interface SerializeColorsInput {
  colors: Record<string, string>;
  hexes: readonly DslHexRef[];
}

export function serializeDslColors(input: SerializeColorsInput): string {
  const out = ['@layer Colors'];
  let count = 0;
  input.hexes.forEach((hex) => {
    const color = parseColor(input.colors[hex.keyId]);
    if (!color) return;
    out.push(`${hex.dslId} = ${color}`);
    count += 1;
  });
  if (count === 0) out.push('# (empty colors mapping)');
  return out.join('\n');
}

export interface SerializeNotesInput {
  notes: Record<string, number>;
  hexes: readonly DslHexRef[];
  presetKnown: boolean;
}

export function serializeDslNotes(input: SerializeNotesInput): string {
  const out: string[] = [];
  input.hexes.forEach((hex) => {
    const midi = input.notes[hex.keyId];
    if (!Number.isFinite(Number(midi))) {
      if (input.presetKnown) out.push(`${hex.dslId} = _`);
      return;
    }
    out.push(`${hex.dslId} = ${noteNameFromMidi(midi)}`);
  });
  if (!out.length) out.push('# (empty notes mapping)');
  return out.join('\n');
}

export interface DslDocumentLayer {
  layerIdx: number;
  name: string;
  map: Record<string, string>;
  accents: Record<string, string>;
}

export interface SerializeDslDocumentInput {
  mode: Action;
  domain: Domain;
  mappingTarget: MappingTarget;
  musicPreset: MusicPresetSetting;
  colorPreset: ColorPresetSetting;
  colorAnimation: ColorAnimation;
  colors: Record<string, string>;
  tuning: Tuning;
  stack: StackConfig;
  diff: boolean;
  allLayers: boolean;
  activeLayer: number;
  layers: readonly DslDocumentLayer[];
  notes: Record<string, number>;
  hexes: readonly DslHexRef[];
  defaultLayer0: Record<string, string>;
}

export function serializeDslDocument(input: SerializeDslDocumentInput): string {
  const domain = input.mappingTarget === 'notes'
    ? 'music'
    : input.mappingTarget === 'colors'
      ? 'colors'
      : 'qwerty';
  const preset = domain === 'music'
    ? musicPresetToDsl(input.musicPreset)
    : domain === 'colors'
      ? colorPresetToDsl(input.colorPreset)
      : 'qwerty';
  const animation = normalizeColorAnimation(input.colorAnimation) ?? { type: 'static', speed: 1 };
  const header = [
    '# MISO Keymap v2',
    `@mode ${input.mode}`,
    `@domain ${domain}`,
    `@preset ${preset}`,
    `@tuning ${input.tuning}edo`,
    `@animation ${animation.type} speed=${formatAnimationSpeed(animation.speed)}`,
    stackDirective(input.stack),
    input.diff ? '# Diff mode: only modified keys' : '# Full assigned keys',
    '',
  ];
  const selected = input.allLayers
    ? input.layers
    : input.layers.filter((layer) => layer.layerIdx === input.activeLayer);
  const parts = selected.map((layer) =>
    serializeDslLayer({
      layerIdx: layer.layerIdx,
      name: layer.name,
      map: layer.map,
      accents: layer.accents,
      hexes: input.hexes,
      defaultLayer0: input.defaultLayer0,
      diffOnly: input.diff,
    }),
  );
  parts.push(
    `@layer Notes\n${serializeDslNotes({
      notes: input.notes,
      hexes: input.hexes,
      presetKnown: domain === 'music' && Boolean(normalizeMusicPreset(input.musicPreset)),
    })}`,
  );
  if (domain === 'colors') {
    parts.push(serializeDslColors({ colors: input.colors, hexes: input.hexes }));
  }
  return header.join('\n') + parts.join('\n\n');
}
