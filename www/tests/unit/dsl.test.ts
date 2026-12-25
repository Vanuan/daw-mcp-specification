import { describe, expect, it } from 'vitest';
import {
  parseMappingHeader,
  parseMetaHeaders,
  resolveKeyReference,
  serializeDslDocument,
  serializeDslLayer,
  serializeDslNotes,
} from '../../src/lib/miso/dsl';
import { buildHexGeometry } from '../../src/lib/miso/geometry';
import { normalizeStack } from '../../src/lib/miso/stack';

const lookupFor = (topology: string, extra?: Record<string, unknown>) => {
  const stack = normalizeStack({ topology, ...(extra ?? {}) });
  const geometry = buildHexGeometry(stack);
  return {
    stack,
    geometry,
    lookup: { axial: geometry.hexByAxial, keyIds: geometry.hexById },
  };
};

describe('parseMetaHeaders', () => {
  it('parses unified headers', () => {
    const meta = parseMetaHeaders(
      ['# MISO Keymap v2', '@mode remap', '@domain music', '@preset wicki-hayden', '@tuning 31edo', '@stack 1x3', '@layer Base'].join('\n'),
    );
    expect(meta).toEqual({
      mode: 'remap',
      domain: 'notes',
      presetRaw: 'wicki-hayden',
      keyColors: null,
      tuning: 31,
      animation: null,
      led: null,
      unified: true,
      warnings: [],
    });
  });

  it('treats legacy @mapping as non-unified and supports domain aliases', () => {
    const legacy = parseMetaHeaders('@mapping notes\n@layer Base');
    expect(legacy.domain).toBe('notes');
    expect(legacy.unified).toBe(false);
    expect(parseMetaHeaders('@domain qwerty').domain).toBe('qwerty');
    expect(parseMetaHeaders('@domain music').domain).toBe('notes');
    expect(parseMetaHeaders('@domain colors').domain).toBe('colors');
    expect(parseMetaHeaders('@domain led').domain).toBe('colors');
  });

  it('parses @animation directives', () => {
    const meta = parseMetaHeaders('@domain colors\n@animation wave speed=2');
    expect(meta.animation).toEqual({ type: 'wave', speed: 2 });
    expect(parseMetaHeaders('@animation chase').animation).toEqual({ type: 'chase', speed: 1 });
    expect(parseMetaHeaders('@animation nope').warnings).toHaveLength(1);
  });

  it('parses @key-colors typing color presets', () => {
    expect(parseMetaHeaders('@domain qwerty\n@key-colors ocean').keyColors).toBe('ocean');
    expect(parseMetaHeaders('@domain qwerty\n@keycolors segments').keyColors).toBe('default');
    expect(parseMetaHeaders('@key-colors custom').warnings).toHaveLength(1);
  });

  it('parses @led directives', () => {
    const marquee = parseMetaHeaders('@led marquee "MISO" speed=1.2 fg=#38bdf8 bg=#0f172a').led;
    expect(marquee).toEqual({
      type: 'text',
      speed: 1.2,
      text: 'MISO',
      textMode: 'marquee',
      fg: '#38bdf8',
      bg: '#0f172a',
      holdMs: 450,
      fadeMs: 250,
    });
    const flash = parseMetaHeaders('@led flash "SAVED" hold=450ms fade=250ms').led;
    expect(flash?.text).toBe('SAVED');
    expect(flash?.textMode).toBe('flash');
    expect(flash?.holdMs).toBe(450);
    expect(flash?.fadeMs).toBe(250);
    expect(parseMetaHeaders('@led ripple fade=400ms').led).toEqual({ type: 'ripple', speed: 1, fadeMs: 400 });
    expect(parseMetaHeaders('@led nope').warnings).toHaveLength(1);
  });

  it('collects warnings for unsupported values', () => {
    const meta = parseMetaHeaders('@mode jam\n@domain synth\n@tuning 7edo');
    expect(meta.mode).toBeNull();
    expect(meta.domain).toBeNull();
    expect(meta.tuning).toBeNull();
    expect(meta.warnings).toHaveLength(3);
  });

  it('parses legacy mapping headers', () => {
    expect(parseMappingHeader('@mapping notes')).toBe('notes');
    expect(parseMappingHeader('@domain music')).toBe('notes');
    expect(parseMappingHeader('@domain qwerty')).toBe('qwerty');
    expect(parseMappingHeader('@domain colors')).toBe('colors');
    expect(parseMappingHeader('@layer Base')).toBeNull();
  });
});

describe('resolveKeyReference', () => {
  it('resolves tile IDs and legacy aliases', () => {
    const { stack, lookup } = lookupFor('1x3');
    expect(resolveKeyReference('T0.12', stack, lookup)).toEqual({ keyId: 'L12' });
    expect(resolveKeyReference('T1.0', stack, lookup)).toEqual({ keyId: 'M0' });
    expect(resolveKeyReference('T2.30', stack, lookup)).toEqual({ keyId: 'R30' });
    expect(resolveKeyReference('L7', stack, lookup)).toEqual({ keyId: 'L7' });
    expect(resolveKeyReference('M3', stack, lookup)).toEqual({ keyId: 'M3' });
    expect(resolveKeyReference('R1', stack, lookup)).toEqual({ keyId: 'R1' });
  });

  it('resolves quadrant IDs and axial coordinates', () => {
    const { stack, geometry, lookup } = lookupFor('2x2');
    expect(resolveKeyReference('TL.12', stack, lookup)).toEqual({ keyId: 'TL12' });
    expect(resolveKeyReference('BR.30', stack, lookup)).toEqual({ keyId: 'BR30' });
    const hex = geometry.hexes[0];
    expect(resolveKeyReference(`(${hex.q},${hex.r})`, stack, lookup)).toEqual({ keyId: hex.keyId });
  });

  it('rejects legacy aliases on non-1x3 stacks and missing quadrants', () => {
    const stacked = lookupFor('1x4');
    expect(resolveKeyReference('L0', stacked.stack, stacked.lookup).error).toContain('Legacy alias L');
    expect(resolveKeyReference('T4.0', stacked.stack, stacked.lookup).error).toContain('not available');

    const lStack = lookupFor('1x2+1', { missing: 'TL' });
    expect(resolveKeyReference('TL.0', lStack.stack, lStack.lookup).error).toContain('missing=TL');
    expect(resolveKeyReference('TR.0', lStack.stack, lStack.lookup)).toEqual({ keyId: 'TR0' });
  });

  it('validates index ranges and unknown syntax', () => {
    const { stack, lookup } = lookupFor('1x3');
    expect(resolveKeyReference('T0.31', stack, lookup).error).toContain('out of range');
    expect(resolveKeyReference('nope', stack, lookup).error).toContain('Unknown key');
    expect(resolveKeyReference('(99,99)', stack, lookup).error).toContain('No key at axial');
  });
});

const hexRefs = [
  { keyId: 'L0', dslId: 'T0.0' },
  { keyId: 'L1', dslId: 'T0.1' },
  { keyId: 'L2', dslId: 'T0.2' },
];

describe('serialization', () => {
  it('serializes qwerty layers with accents and cleared default markers', () => {
    const output = serializeDslLayer({
      layerIdx: 0,
      name: 'Base',
      map: { L0: '', L1: 'Q', L2: '' },
      accents: { L1: '#ff9f43' },
      hexes: hexRefs,
      defaultLayer0: { L0: 'Esc', L1: 'Q', L2: 'W' },
      diffOnly: false,
    });
    expect(output).toBe('@layer Base\nT0.0 = _\nT0.1 = Q #ff9f43\nT0.2 = _');
  });

  it('serializes diff layers relative to defaults', () => {
    const output = serializeDslLayer({
      layerIdx: 0,
      name: 'Base',
      map: { L0: 'Esc', L1: 'Q', L2: 'X' },
      accents: {},
      hexes: hexRefs,
      defaultLayer0: { L0: 'Esc', L1: 'Q', L2: 'W' },
      diffOnly: true,
    });
    expect(output).toBe('@layer Base\nT0.2 = X');
  });

  it('serializes non-diff layers and empty layer markers', () => {
    expect(
      serializeDslLayer({
        layerIdx: 1,
        name: 'Fn',
        map: { L1: 'Vol+' },
        accents: {},
        hexes: hexRefs,
        defaultLayer0: {},
        diffOnly: false,
      }),
    ).toBe('@layer Fn\nT0.1 = Vol+');
    expect(
      serializeDslLayer({
        layerIdx: 1,
        name: 'Fn',
        map: {},
        accents: {},
        hexes: hexRefs,
        defaultLayer0: {},
        diffOnly: false,
      }),
    ).toBe('@layer Fn\n# (empty layer)');
  });

  it('serializes notes and cleared markers when a preset is known', () => {
    expect(serializeDslNotes({ notes: { L0: 60 }, hexes: hexRefs, presetKnown: false })).toBe('T0.0 = C4');
    expect(serializeDslNotes({ notes: { L0: 60 }, hexes: hexRefs, presetKnown: true })).toBe(
      'T0.0 = C4\nT0.1 = _\nT0.2 = _',
    );
    expect(serializeDslNotes({ notes: {}, hexes: hexRefs, presetKnown: false })).toBe('# (empty notes mapping)');
  });

  it('serializes a complete unified document', () => {
    const doc = serializeDslDocument({
      mode: 'remap',
      domain: 'music',
      mappingTarget: 'notes',
      musicPreset: 'bosanquet',
      colorPreset: 'rainbow',
      colorAnimation: { type: 'static', speed: 1 },
      colors: {},
      tuning: 31,
      stack: normalizeStack({ topology: '1x2+1', missing: 'TL', rot: 60, level: 'none' }),
      diff: false,
      allLayers: false,
      activeLayer: 0,
      layers: [
        { layerIdx: 0, name: 'Base', map: { L0: 'A' }, accents: {} },
        { layerIdx: 1, name: 'Fn', map: { L0: 'B' }, accents: {} },
      ],
      notes: { L0: 62 },
      hexes: hexRefs,
      defaultLayer0: {},
    });
    expect(doc).toContain('# MISO Keymap v2');
    expect(doc).toContain('@mode remap');
    expect(doc).toContain('@domain music');
    expect(doc).toContain('@preset bosanquet');
    expect(doc).toContain('@tuning 31edo');
    expect(doc).toContain('@stack 1x2+1 missing=TL rot=60 level=none');
    expect(doc).toContain('@layer Base\nT0.0 = A');
    expect(doc).not.toContain('@layer Fn');
    expect(doc).toContain('@layer Notes\nT0.0 = D4\nT0.1 = _\nT0.2 = _');
  });

  it('serializes colors and LED animation in the colors domain', () => {
    const doc = serializeDslDocument({
      mode: 'remap',
      domain: 'colors',
      mappingTarget: 'colors',
      musicPreset: 'wicki',
      colorPreset: 'rainbow',
      colorAnimation: { type: 'chase', speed: 2 },
      colors: { L0: '#ff0000', L2: '#00ff00' },
      tuning: 12,
      stack: normalizeStack('1x3'),
      diff: false,
      allLayers: false,
      activeLayer: 0,
      layers: [{ layerIdx: 0, name: 'Base', map: {}, accents: {} }],
      notes: {},
      hexes: hexRefs,
      defaultLayer0: {},
    });
    expect(doc).toContain('@domain colors');
    expect(doc).toContain('@preset rainbow');
    expect(doc).toContain('@animation chase speed=2.0');
    expect(doc).toContain('@layer Colors');
    expect(doc).toContain('T0.0 = #ff0000');
    expect(doc).toContain('T0.2 = #00ff00');
    expect(doc).not.toContain('T0.1 = #');
  });

  it('serializes LED text and ripple directives', () => {
    const base = {
      mode: 'play' as const,
      domain: 'colors' as const,
      mappingTarget: 'colors' as const,
      musicPreset: 'wicki' as const,
      colorPreset: 'rainbow' as const,
      colors: {},
      tuning: 12 as const,
      stack: normalizeStack('1x3'),
      diff: false,
      allLayers: false,
      activeLayer: 0,
      layers: [{ layerIdx: 0, name: 'Base', map: {}, accents: {} }],
      notes: {},
      hexes: hexRefs,
      defaultLayer0: {},
    };
    const marquee = serializeDslDocument({
      ...base,
      colorAnimation: {
        type: 'text',
        speed: 1.2,
        text: 'DAW MCP',
        textMode: 'marquee',
        fg: '#38bdf8',
        bg: '#0f172a',
        holdMs: 450,
        fadeMs: 250,
      },
    });
    expect(marquee).toContain('@led marquee "DAW MCP" speed=1.2 fg=#38bdf8 bg=#0f172a');

    const flash = serializeDslDocument({
      ...base,
      colorAnimation: {
        type: 'text',
        speed: 1,
        text: 'SAVED',
        textMode: 'flash',
        fg: '#38bdf8',
        bg: '#0f172a',
        holdMs: 450,
        fadeMs: 250,
      },
    });
    expect(flash).toContain('@led flash "SAVED" speed=1.0 hold=450ms fade=250ms fg=#38bdf8 bg=#0f172a');

    const ripple = serializeDslDocument({
      ...base,
      colorAnimation: { type: 'ripple', speed: 1, fadeMs: 400 },
    });
    expect(ripple).toContain('@led ripple speed=1.0 fade=400ms');
  });

  it('exports all layers when requested and uses qwerty preset in qwerty domain', () => {
    const doc = serializeDslDocument({
      mode: 'play',
      domain: 'qwerty',
      mappingTarget: 'qwerty',
      musicPreset: 'bosanquet',
      colorPreset: 'rainbow',
      keyColors: 'ocean',
      colorAnimation: { type: 'static', speed: 1 },
      colors: {},
      tuning: 12,
      stack: normalizeStack('1x3'),
      diff: false,
      allLayers: true,
      activeLayer: 0,
      layers: [
        { layerIdx: 0, name: 'Base', map: { L0: 'A' }, accents: {} },
        { layerIdx: 1, name: 'Fn', map: { L0: 'B' }, accents: {} },
      ],
      notes: {},
      hexes: hexRefs,
      defaultLayer0: {},
    });
    expect(doc).toContain('@domain qwerty');
    expect(doc).toContain('@preset qwerty');
    expect(doc).toContain('@key-colors ocean');
    expect(doc).toContain('@layer Base');
    expect(doc).toContain('@layer Fn');
    expect(doc).not.toContain('@layer Notes\nT0.0 = _');
  });
});
