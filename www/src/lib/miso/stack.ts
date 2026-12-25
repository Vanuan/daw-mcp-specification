import type { Quadrant, StackConfig, StackInput, StackRotation, StackTopology } from './types';

export const TOPOLOGIES: readonly StackTopology[] = ['1x3', '1x4', '1x2+1', '2x2'];
export const QUADRANTS: readonly Quadrant[] = ['BR', 'BL', 'TL', 'TR'];
export const ROTATIONS: readonly StackRotation[] = [0, 60, 120];

export function normalizeStack(input: StackInput | string | null | undefined = {}): StackConfig {
  const source: StackInput = typeof input === 'string' ? { topology: input } : input ?? {};
  const topology = TOPOLOGIES.includes(source.topology as StackTopology)
    ? (source.topology as StackTopology)
    : '1x3';
  const rot = ROTATIONS.includes(Number(source.rot) as StackRotation)
    ? (Number(source.rot) as StackRotation)
    : 0;
  const level = source.level === 'none' ? 'none' : 'auto';
  const missingRaw = String(source.missing || 'BR').toUpperCase();
  const missing = QUADRANTS.includes(missingRaw as Quadrant) ? (missingRaw as Quadrant) : 'BR';
  return { topology, rot, level, missing };
}

export function stackKey(stack: StackConfig): string {
  const base = `${stack.topology}|rot=${stack.rot}|level=${stack.level}`;
  return stack.topology === '1x2+1' ? `${base}|missing=${stack.missing}` : base;
}

export function stackDirective(stack: StackConfig): string {
  const parts = [`@stack ${stack.topology}`];
  if (stack.topology === '1x2+1') parts.push(`missing=${stack.missing}`);
  parts.push(`rot=${stack.rot}`, `level=${stack.level}`);
  return parts.join(' ');
}

export function stackStorageKey(stack: StackConfig): string {
  if (stack.topology === '1x3' && stack.rot === 0 && stack.level === 'auto') return 'miso_3seg_remapper_v2';
  if (stack.topology === '2x2' && stack.rot === 0 && stack.level === 'auto') return 'miso_4seg_remapper_v2';
  const slug = stackKey(stack).replace(/[^a-z0-9]+/gi, '_').toLowerCase();
  return `miso_stack_${slug}_v1`;
}

export const DEFAULT_STACK_3: StackConfig = normalizeStack({ topology: '1x3', rot: 0, level: 'auto' });
export const DEFAULT_STACK_4: StackConfig = normalizeStack({ topology: '2x2', rot: 0, level: 'auto' });

export interface StackHeaderParseResult {
  stack: StackConfig | null;
  warnings: string[];
}

export function parseStackHeader(text: string): StackHeaderParseResult {
  const warnings: string[] = [];
  const lines = text.split(/\r?\n/);
  for (const rawLine of lines) {
    const raw = rawLine.trim();
    if (!raw || raw.startsWith('#')) continue;
    const directiveLine = raw.replace(/\s+#.*$/, '').trim();
    const match = /^@(?:stack|layout)\b(.*)$/i.exec(directiveLine);
    if (!match) continue;
    const tokens = match[1].trim().split(/\s+/).filter(Boolean);
    const stack: StackConfig = { topology: '1x3', rot: 0, level: 'auto', missing: 'BR' };
    const topoRaw = (tokens.shift() || '').toLowerCase();
    if (TOPOLOGIES.includes(topoRaw as StackTopology)) stack.topology = topoRaw as StackTopology;
    else warnings.push(`@stack: Unknown topology "${topoRaw || ''}" (using 1x3).`);
    tokens.forEach((token) => {
      const eq = token.indexOf('=');
      if (eq === -1) {
        warnings.push(`@stack: Ignored modifier "${token}".`);
        return;
      }
      const key = token.slice(0, eq).toLowerCase();
      const valueRaw = token.slice(eq + 1);
      const value = valueRaw.toLowerCase();
      if (key === 'rot') {
        if (['0', '60', '120'].includes(value)) stack.rot = Number(value) as StackRotation;
        else warnings.push(`@stack: Unsupported rot=${valueRaw}; use 0, 60, or 120.`);
      } else if (key === 'level') {
        if (value === 'auto' || value === 'none') stack.level = value;
        else warnings.push(`@stack: Unsupported level=${valueRaw}; use auto or none.`);
      } else if (key === 'missing') {
        const missing = valueRaw.toUpperCase();
        if (QUADRANTS.includes(missing as Quadrant)) stack.missing = missing as Quadrant;
        else warnings.push(`@stack: Unsupported missing=${valueRaw}; use BR, BL, TL, or TR.`);
      } else {
        warnings.push(`@stack: Ignored unknown modifier "${token}".`);
      }
    });
    return { stack: normalizeStack(stack), warnings };
  }
  return { stack: null, warnings };
}
