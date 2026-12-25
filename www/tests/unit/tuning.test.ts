import { describe, expect, it } from 'vitest';
import { VALID_TUNINGS, normalizeTuning, tuningLabel } from '../../src/lib/miso/tuning';

describe('tuning', () => {
  it('accepts numeric and edo-suffixed values', () => {
    expect(normalizeTuning(12)).toBe(12);
    expect(normalizeTuning('31edo')).toBe(31);
    expect(normalizeTuning('53 EDO')).toBe(53);
    expect(VALID_TUNINGS).toContain(19);
  });

  it('rejects unsupported values', () => {
    expect(normalizeTuning(7)).toBeNull();
    expect(normalizeTuning('just')).toBeNull();
    expect(normalizeTuning(null)).toBeNull();
  });

  it('formats labels', () => {
    expect(tuningLabel(31)).toBe('31edo');
  });
});
