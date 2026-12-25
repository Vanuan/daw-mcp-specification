import { describe, expect, it } from 'vitest';
import { parseColor } from '../../src/lib/miso/colors';
import {
  fireColorAt,
  hexLifeSeed,
  hexLifeStep,
  spectrumColorFor,
} from '../../src/lib/miso/led-effects';

describe('spectrum colors', () => {
  it('maps column and amplitude to valid hex colors', () => {
    for (const col of [0, 3, 6]) {
      for (const amp of [0, 0.5, 1]) {
        const color = spectrumColorFor({ row: 2, col }, 7, amp);
        expect(parseColor(color)).toBe(color);
      }
    }
    expect(spectrumColorFor({ row: 0, col: 0 }, 7, 0.9)).not.toBe(
      spectrumColorFor({ row: 0, col: 0 }, 7, 0.1),
    );
  });
});

describe('fire effect', () => {
  it('produces valid hex colors that evolve over time and row', () => {
    const bottom = fireColorAt({ q: 0, r: 0, row: 10, col: 0 }, 0, 1, 10);
    const top = fireColorAt({ q: 0, r: 5, row: 0, col: 0 }, 0, 1, 10);
    expect(parseColor(bottom)).toBe(bottom);
    expect(parseColor(top)).toBe(top);
    expect(bottom).not.toBe(top);
    const later = fireColorAt({ q: 0, r: 0, row: 10, col: 0 }, 0.4, 1, 10);
    expect(later).not.toBe(bottom);
  });
});

describe('hex cellular automata', () => {
  const keys = [
    { keyId: 'center', q: 0, r: 0, row: 0, col: 0 },
    { keyId: 'a', q: 1, r: 0, row: 0, col: 1 },
    { keyId: 'b', q: 0, r: -1, row: 0, col: 2 },
    { keyId: 'c', q: -1, r: 1, row: 0, col: 3 },
  ];

  it('seeds deterministically per cycle', () => {
    const a = hexLifeSeed(keys, 0);
    const b = hexLifeSeed(keys, 0);
    expect([...a]).toEqual([...b]);
    expect(a.size).toBeGreaterThan(0);
  });

  it('applies Conway B3/S23 birth and survival on hex neighbors', () => {
    const live = new Set(['a', 'b', 'c']);
    const next = hexLifeStep(keys, live);
    expect([...next]).toEqual(['center']);
    const two = hexLifeStep(keys, new Set(['a', 'b']));
    expect(two.size).toBe(0);
  });
});
