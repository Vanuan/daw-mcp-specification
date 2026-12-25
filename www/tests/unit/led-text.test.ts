import { describe, expect, it } from 'vitest';
import {
  axialToOffset,
  buildPixelGrid,
  compileTextTape,
  compileWeightedTape,
  MISO_HEX_FONT,
  sampleRasterTextFrame,
  sampleTextFrame,
  sampleWeightedTextFrame,
} from '../../src/lib/miso/led-text';
import { MISO_HEX_WEIGHTED_FONT } from '../../src/lib/miso/font-dsl';

function gridKeys(cols: number, rows: number) {
  const keys: Array<{ id: string; q: number; r: number }> = [];
  for (let r = 0; r < rows; r += 1) {
    for (let q = 0; q < cols; q += 1) {
      keys.push({ id: `k${r}-${q}`, q, r });
    }
  }
  return keys;
}

describe('hex pixel grid', () => {
  it('maps axial coordinates to an odd-r offset grid', () => {
    expect(axialToOffset(0, 0)).toEqual({ col: 0, row: 0 });
    expect(axialToOffset(0, 1)).toEqual({ col: 0, row: 1 });
    expect(axialToOffset(1, 1)).toEqual({ col: 1, row: 1 });
    expect(axialToOffset(0, 2)).toEqual({ col: 1, row: 2 });
  });

  it('builds a staggered buffer and leaves gaps null', () => {
    const keys = [
      { id: 'a', q: 0, r: 0 },
      { id: 'b', q: 0, r: 1 },
      { id: 'c', q: 1, r: 1 },
    ];
    const grid = buildPixelGrid(keys);
    expect(grid.width).toBe(2);
    expect(grid.height).toBe(2);
    expect(grid.grid[0][0]).toBe('a');
    expect(grid.grid[0][1]).toBeNull();
    expect(grid.grid[1][0]).toBe('b');
    expect(grid.grid[1][1]).toBe('c');
    expect(buildPixelGrid([])).toEqual({ grid: [], width: 0, height: 0 });
  });
});

describe('miso-hex-5 font', () => {
  it('compiles a tape for uppercase text with tracking', () => {
    const tape = compileTextTape('MI');
    const mWidth = MISO_HEX_FONT.glyphs.M[0].length;
    const iWidth = MISO_HEX_FONT.glyphs.I[0].length;
    expect(tape.height).toBe(5);
    expect(tape.width).toBe(mWidth + MISO_HEX_FONT.tracking + iWidth);
    expect(tape.rows).toHaveLength(5);
    expect(tape.rows.every((row) => row.every((bit) => bit === 0 || bit === 1))).toBe(true);
  });

  it('falls back to a blank spacer for unknown characters', () => {
    const tape = compileTextTape('?');
    expect(tape.width).toBe(MISO_HEX_FONT.glyphs[' '][0].length);
    expect(tape.rows.flat().every((bit) => bit === 0)).toBe(true);
  });
});

describe('sampleTextFrame', () => {
  const board = buildPixelGrid(gridKeys(6, 7));

  it('emits one RGB pixel per board key', () => {
    const frame = sampleTextFrame(board, 'MISO', 0, { mode: 'marquee' });
    expect(frame).toHaveLength(42);
    expect(new Set(frame.map((p) => p.id)).size).toBe(42);
    for (const pixel of frame) {
      expect(pixel.r).toBeGreaterThanOrEqual(0);
      expect(pixel.r).toBeLessThanOrEqual(255);
    }
  });

  it('scrolls marquee pixels over time', () => {
    const frameA = sampleTextFrame(board, 'MISO', 0, { mode: 'marquee', fg: '#ffffff', bg: '#000000' });
    const frameB = sampleTextFrame(board, 'MISO', 700, { mode: 'marquee', fg: '#ffffff', bg: '#000000' });
    expect(frameB.map((p) => p.r)).not.toEqual(frameA.map((p) => p.r));
  });

  it('falls back when canvas is unavailable', () => {
    expect(sampleRasterTextFrame([{ id: 'a', cx: 0, cy: 0 }], 'MISO', 0)).toBeNull();
  });

  it('flashes one glyph with a hold/fade envelope', () => {
    const hold = sampleTextFrame(board, 'AB', 0, { mode: 'flash', holdMs: 450, fadeMs: 250 });
    const midFade = sampleTextFrame(board, 'AB', 575, { mode: 'flash', holdMs: 450, fadeMs: 250 });
    expect(hold.some((p) => p.r === 56)).toBe(true);
    expect(midFade.some((p) => p.r > 0 && p.r < 56)).toBe(true);
    expect(sampleTextFrame(board, 'AB', 900, { mode: 'flash', holdMs: 450, fadeMs: 250 })).not.toEqual(hold);
  });
});

describe('weighted hex font sampling', () => {
  const board = buildPixelGrid(gridKeys(13, 11));
  const flashOpts = {
    mode: 'flash' as const,
    fg: '#ffffff',
    bg: '#000000',
    holdMs: 1000,
    fadeMs: 500,
  };

  it('compiles weighted tapes with tracking', () => {
    const tape = compileWeightedTape('S', MISO_HEX_WEIGHTED_FONT);
    expect(tape.height).toBe(9);
    expect(tape.width).toBe(MISO_HEX_WEIGHTED_FONT.glyphs.S.width);
    const tape2 = compileWeightedTape('SI', MISO_HEX_WEIGHTED_FONT);
    expect(tape2.width).toBe(
      MISO_HEX_WEIGHTED_FONT.glyphs.S.width +
        MISO_HEX_WEIGHTED_FONT.tracking +
        MISO_HEX_WEIGHTED_FONT.glyphs.I.width,
    );
  });

  it('samples per-hex antialiased weights in flash mode', () => {
    const frame = sampleWeightedTextFrame(board, 'S', 0, flashOpts, MISO_HEX_WEIGHTED_FONT);
    expect(frame).toHaveLength(13 * 11);
    const shades = new Set(frame.map((pixel) => pixel.r));
    expect(shades.size).toBeGreaterThan(2);
    expect(Math.max(...frame.map((pixel) => pixel.r))).toBe(255);
  });

  it('smoothly scrolls weighted marquee text', () => {
    const opts = { mode: 'marquee' as const, fg: '#ffffff', bg: '#000000', smooth: true };
    const frameA = sampleWeightedTextFrame(board, 'S', 0, opts, MISO_HEX_WEIGHTED_FONT);
    const frameB = sampleWeightedTextFrame(board, 'S', 800, opts, MISO_HEX_WEIGHTED_FONT);
    expect(frameB.map((pixel) => pixel.r)).not.toEqual(frameA.map((pixel) => pixel.r));
  });
});
