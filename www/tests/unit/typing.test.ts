import { describe, expect, it } from 'vitest';
import {
  normalizeTypingColorPreset,
  normalizeTypingLayout,
  typingColorPresetFor,
  typingLayoutFor,
} from '../../src/lib/miso/typing';

const baseLayer = {
  q: 'Q',
  w: 'W',
  e: 'E',
  r: 'R',
  t: 'T',
  y: 'Y',
  u: 'U',
  i: 'I',
  o: 'O',
  p: 'P',
  a: 'A',
  s: 'S',
  d: 'D',
  f: 'F',
  g: 'G',
  h: 'H',
  j: 'J',
  k: 'K',
  l: 'L',
  z: 'Z',
  x: 'X',
  c: 'C',
  v: 'V',
  b: 'B',
  n: 'N',
  m: 'M',
  semi: ';',
  quote: "'",
  comma: ',',
  dot: '.',
  slash: '/',
  esc: 'Esc',
  shift: 'Shift',
  blank: '',
};

describe('typing layout presets', () => {
  it('normalizes layout names and aliases', () => {
    expect(normalizeTypingLayout('Default')).toBe('qwerty');
    expect(normalizeTypingLayout('Dvorak')).toBe('dvorak');
    expect(normalizeTypingLayout('colemak')).toBe('colemak');
    expect(normalizeTypingLayout('azerty')).toBe('azerty');
    expect(normalizeTypingLayout('qwertz')).toBe('qwertz');
    expect(normalizeTypingLayout('unknown')).toBeNull();
  });

  it('leaves QWERTY untouched and keeps non-letter keys', () => {
    const out = typingLayoutFor(baseLayer, 'qwerty');
    expect(out).toEqual(baseLayer);
    expect(typingLayoutFor(baseLayer, 'dvorak').esc).toBe('Esc');
    expect(typingLayoutFor(baseLayer, 'dvorak').shift).toBe('Shift');
    expect(typingLayoutFor(baseLayer, 'dvorak').blank).toBe('');
  });

  it('applies Dvorak, Colemak, AZERTY, and QWERTZ key positions', () => {
    const dvorak = typingLayoutFor(baseLayer, 'dvorak');
    expect([dvorak.q, dvorak.w, dvorak.e, dvorak.r, dvorak.t, dvorak.y, dvorak.semi, dvorak.z]).toEqual([
      "'",
      ',',
      '.',
      'P',
      'Y',
      'F',
      'S',
      ';',
    ]);

    const colemak = typingLayoutFor(baseLayer, 'colemak');
    expect([colemak.e, colemak.r, colemak.t, colemak.y, colemak.o, colemak.p, colemak.s, colemak.n]).toEqual([
      'F',
      'P',
      'G',
      'J',
      'Y',
      ';',
      'R',
      'K',
    ]);

    const azerty = typingLayoutFor(baseLayer, 'azerty');
    expect([azerty.q, azerty.w, azerty.a, azerty.z, azerty.semi, azerty.m]).toEqual([
      'A',
      'Z',
      'Q',
      'W',
      'M',
      ',',
    ]);

    const qwertz = typingLayoutFor(baseLayer, 'qwertz');
    expect([qwertz.y, qwertz.z]).toEqual(['Z', 'Y']);
  });
});

describe('typing color presets', () => {
  const hexes = [
    { keyId: 'a', row: 0, col: 0, segId: 0, localIdx: 0 },
    { keyId: 'b', row: 0, col: 1, segId: 1, localIdx: 0 },
    { keyId: 'c', row: 0, col: 2, segId: 2, localIdx: 0 },
    { keyId: 'd', row: 0, col: 3, segId: 3, localIdx: 0 },
  ];

  it('normalizes color preset names and aliases', () => {
    expect(normalizeTypingColorPreset('Segments')).toBe('default');
    expect(normalizeTypingColorPreset('tiles')).toBe('default');
    expect(normalizeTypingColorPreset('pastel')).toBe('pastel');
    expect(normalizeTypingColorPreset('ocean')).toBe('ocean');
    expect(normalizeTypingColorPreset('sunset')).toBe('sunset');
    expect(normalizeTypingColorPreset('mono')).toBe('mono');
    expect(normalizeTypingColorPreset('neon')).toBe('neon');
    expect(normalizeTypingColorPreset('unknown')).toBeNull();
  });

  it('returns no accents for the default segment preset', () => {
    expect(typingColorPresetFor(hexes, 'default')).toEqual({});
    expect(typingColorPresetFor(hexes, 'segments')).toEqual({});
  });

  it.each(['pastel', 'ocean', 'sunset', 'mono', 'neon'])('assigns a hex color per key for %s', (preset) => {
    const colors = typingColorPresetFor(hexes, preset);
    expect(Object.keys(colors)).toEqual(['a', 'b', 'c', 'd']);
    for (const value of Object.values(colors)) {
      expect(value).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });

  it('groups colors by segment id so quadrants stay distinct', () => {
    const palette = typingColorPresetFor(hexes, 'neon');
    expect(palette.a).not.toBe(palette.b);
    expect(palette.b).not.toBe(palette.c);
    expect(palette.c).not.toBe(palette.d);
  });
});
