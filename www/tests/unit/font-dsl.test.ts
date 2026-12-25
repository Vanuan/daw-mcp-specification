import { describe, expect, it } from 'vitest';
import {
  MISO_HEX_FONT_DSL,
  MISO_HEX_WEIGHTED_FONT,
  parseFontDsl,
  serializeFontDsl,
} from '../../src/lib/miso/font-dsl';

describe('font DSL', () => {
  it('parses the built-in weighted hex font', () => {
    const { font, warnings } = parseFontDsl(MISO_HEX_FONT_DSL);
    expect(warnings).toEqual([]);
    expect(font.name).toBe('miso-hex-display');
    expect(font.height).toBe(9);
    expect(font.tracking).toBe(1);
    for (const ch of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789') {
      expect(font.glyphs[ch]).toBeDefined();
      expect(font.glyphs[ch].rows).toHaveLength(9);
      expect(font.glyphs[ch].width).toBeGreaterThan(0);
    }
    expect(font.glyphs.S.rows[0][1]).toBeCloseTo(0.3);
    expect(font.glyphs.S.rows[0][2]).toBe(1);
    expect(font.glyphs.O.rows[0][1]).toBeCloseTo(0.3);
  });

  it('round-trips through serializeFontDsl', () => {
    const parsed = parseFontDsl(MISO_HEX_FONT_DSL);
    const serialized = serializeFontDsl(parsed.font);
    expect(serialized).toContain('@font miso-hex-display');
    expect(serialized).toContain('@glyph S');
    const again = parseFontDsl(serialized);
    expect(again.warnings).toEqual([]);
    expect(again.font).toEqual(parsed.font);
  });

  it('parses custom glyph weights and blank space glyphs', () => {
    const { font, warnings } = parseFontDsl(
      [
        '@font test',
        '@height 2',
        '@tracking 0',
        '@glyph a',
        '.5',
        '@9',
        '@glyph space',
        '..',
        '..',
      ].join('\n'),
    );
    expect(warnings).toEqual([]);
    expect(font.name).toBe('test');
    expect(font.glyphs.A.rows).toEqual([
      [0, 0.5],
      [1, 0.9],
    ]);
    expect(font.glyphs[' '].width).toBe(2);
    expect(MISO_HEX_WEIGHTED_FONT.glyphs.A).toBeDefined();
  });
});
