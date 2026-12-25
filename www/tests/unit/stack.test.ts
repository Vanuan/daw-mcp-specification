import { describe, expect, it } from 'vitest';
import {
  DEFAULT_STACK_3,
  DEFAULT_STACK_4,
  normalizeStack,
  parseStackHeader,
  stackDirective,
  stackKey,
  stackStorageKey,
} from '../../src/lib/miso/stack';

describe('stack model', () => {
  it('normalizes invalid input to the default 1x3 stack', () => {
    expect(normalizeStack()).toEqual({ topology: '1x3', rot: 0, level: 'auto', missing: 'BR' });
    expect(normalizeStack({ topology: 'wrong', rot: 33, level: 'weird', missing: 'XX' })).toEqual({
      topology: '1x3',
      rot: 0,
      level: 'auto',
      missing: 'BR',
    });
  });

  it('normalizes valid values and string input', () => {
    expect(normalizeStack({ topology: '1x2+1', rot: '60', level: 'none', missing: 'tl' })).toEqual({
      topology: '1x2+1',
      rot: 60,
      level: 'none',
      missing: 'TL',
    });
    expect(normalizeStack('2x2')).toEqual(DEFAULT_STACK_4);
    expect(DEFAULT_STACK_3.topology).toBe('1x3');
  });

  it('builds stable keys and directives', () => {
    const stack = normalizeStack({ topology: '1x2+1', missing: 'TL', rot: 60, level: 'none' });
    expect(stackKey(stack)).toBe('1x2+1|rot=60|level=none|missing=TL');
    expect(stackDirective(stack)).toBe('@stack 1x2+1 missing=TL rot=60 level=none');
    expect(stackDirective(DEFAULT_STACK_4)).toBe('@stack 2x2 rot=0 level=auto');
  });

  it('keeps legacy storage keys for the two original boards', () => {
    expect(stackStorageKey(DEFAULT_STACK_3)).toBe('miso_3seg_remapper_v2');
    expect(stackStorageKey(DEFAULT_STACK_4)).toBe('miso_4seg_remapper_v2');
    expect(stackStorageKey(normalizeStack({ topology: '1x4' }))).toBe('miso_stack_1x4_rot_0_level_auto_v1');
  });
});

describe('parseStackHeader', () => {
  it('parses @stack with modifiers and strips inline comments', () => {
    const result = parseStackHeader('# comment\n@stack 1x2+1 missing=BL rot=120 level=none # note\n@layer Base');
    expect(result.stack).toEqual({ topology: '1x2+1', rot: 120, level: 'none', missing: 'BL' });
    expect(result.warnings).toEqual([]);
  });

  it('supports the legacy @layout alias', () => {
    expect(parseStackHeader('@layout 1x4 rot=60').stack).toEqual({
      topology: '1x4',
      rot: 60,
      level: 'auto',
      missing: 'BR',
    });
  });

  it('warns but still returns a normalized stack for bad modifiers', () => {
    const result = parseStackHeader('@stack 9x9 rot=45 foo=bar\n@layer Base');
    expect(result.stack?.topology).toBe('1x3');
    expect(result.warnings.some((warning) => warning.includes('Unknown topology'))).toBe(true);
    expect(result.warnings.some((warning) => warning.includes('Unsupported rot'))).toBe(true);
    expect(result.warnings.some((warning) => warning.includes('Ignored unknown modifier'))).toBe(true);
  });

  it('returns null when no stack directive exists', () => {
    expect(parseStackHeader('@layer Base\nT0.0 = A')).toEqual({ stack: null, warnings: [] });
  });
});
