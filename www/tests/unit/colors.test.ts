import { describe, expect, it } from 'vitest';
import {
  COLOR_ANIMATION_TYPES,
  COLOR_PALETTE,
  COLOR_PRESETS,
  colorAtTime,
  colorPresetFor,
  colorPresetToDsl,
  formatAnimationSpeed,
  normalizeAnimationSpeed,
  normalizeColorAnimation,
  normalizeColorAnimationType,
  normalizeColorPreset,
  mixColors,
  parseColor,
} from '../../src/lib/miso/colors';

const hexes = Array.from({ length: 31 }, (_, index) => ({
  keyId: `K${index}`,
  row: Math.floor(index / 7),
  col: index % 7,
  segId: index % 4,
  localIdx: index,
}));

describe('color parsing', () => {
  it('normalizes hex colors', () => {
    expect(parseColor('#FF9F43')).toBe('#ff9f43');
    expect(parseColor('f93')).toBe('#ff9933');
    expect(parseColor('#f93')).toBe('#ff9933');
    expect(parseColor('red')).toBeNull();
    expect(parseColor('#12345')).toBeNull();
    expect(parseColor(null)).toBeNull();
  });

  it('exposes a palette and presets', () => {
    expect(COLOR_PALETTE.length).toBeGreaterThan(8);
    expect(COLOR_PRESETS).toEqual(['rainbow', 'wave', 'heat', 'segments', 'solid']);
    expect(COLOR_ANIMATION_TYPES).toContain('chase');
    expect(COLOR_ANIMATION_TYPES).toContain('ripple');
    expect(COLOR_ANIMATION_TYPES).toContain('text');
  });
});

describe('color presets and animations', () => {
  it('normalizes preset names', () => {
    expect(normalizeColorPreset('Spectrum')).toBe('rainbow');
    expect(normalizeColorPreset('tiles')).toBe('segments');
    expect(normalizeColorPreset('custom')).toBeNull();
    expect(colorPresetToDsl('heat')).toBe('heat');
    expect(colorPresetToDsl('custom')).toBe('custom');
  });

  it('generates a valid color for each key in every preset', () => {
    for (const preset of COLOR_PRESETS) {
      const colors = colorPresetFor(hexes, preset);
      expect(Object.keys(colors)).toHaveLength(hexes.length);
      for (const color of Object.values(colors)) {
        expect(parseColor(color)).toBe(color);
      }
    }
  });

  it('normalizes animation types, speed and objects', () => {
    expect(normalizeColorAnimationType('Rainbow')).toBe('rainbow');
    expect(normalizeColorAnimationType('unknown')).toBeNull();
    expect(normalizeAnimationSpeed(9)).toBe(4);
    expect(normalizeAnimationSpeed(0.01)).toBe(0.25);
    expect(normalizeAnimationSpeed('abc', 2)).toBe(2);
    expect(normalizeColorAnimation({ type: 'wave', speed: '1.5' })).toEqual({ type: 'wave', speed: 1.5 });
    expect(normalizeColorAnimation({ type: 'nope' })).toBeNull();
    expect(normalizeColorAnimation({ type: 'text' })).toEqual({
      type: 'text',
      speed: 1,
      text: 'MISO',
      textMode: 'marquee',
      fg: '#38bdf8',
      bg: '#0f172a',
      holdMs: 450,
      fadeMs: 250,
    });
    expect(
      normalizeColorAnimation({
        type: 'text',
        textMode: 'flash',
        text: 'SAVED',
        fg: '#f93',
        holdMs: '450ms',
        fadeMs: '0.25s',
      }),
    ).toEqual({
      type: 'text',
      speed: 1,
      text: 'SAVED',
      textMode: 'flash',
      fg: '#ff9933',
      bg: '#0f172a',
      holdMs: 450,
      fadeMs: 250,
    });
    expect(normalizeColorAnimation({ type: 'ripple', fadeMs: '400ms' })).toEqual({
      type: 'ripple',
      speed: 1,
      fadeMs: 400,
    });
    expect(formatAnimationSpeed(1)).toBe('1.0');
    expect(formatAnimationSpeed(1.25)).toBe('1.25');
  });

  it('mixes colors for LED overlays', () => {
    expect(mixColors('#000000', '#ffffff', 0)).toBe('#000000');
    expect(mixColors('#000000', '#ffffff', 1)).toBe('#ffffff');
    expect(mixColors('#000000', '#ffffff', 0.5)).toBe('#808080');
  });

  it('keeps static colors unchanged', () => {
    expect(colorAtTime('#ff9f43', hexes[0], 12.3, { type: 'static', speed: 1 })).toBe('#ff9f43');
  });

  it('animates mapped colors', () => {
    for (const type of ['breathe', 'pulse', 'wave', 'rainbow', 'chase'] as const) {
      const base = colorAtTime('#ff9f43', hexes[5], 0, { type, speed: 1 });
      const samples = [0.37, 0.8, 1.2].map((time) => colorAtTime('#ff9f43', hexes[5], time, { type, speed: 1 }));
      for (const sample of samples) expect(parseColor(sample)).toBe(sample);
      expect(samples.some((sample) => sample !== base)).toBe(true);
    }
  });
});
