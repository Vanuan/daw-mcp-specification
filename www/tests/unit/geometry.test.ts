import { describe, expect, it } from 'vitest';
import { normalizeStack } from '../../src/lib/miso/stack';
import {
  QUAD_ORDER,
  buildHexGeometry,
  quadrantSegments,
  segmentsForStack,
} from '../../src/lib/miso/geometry';

describe('segments', () => {
  it('returns the right tile counts and prefixes', () => {
    expect(segmentsForStack(normalizeStack('1x3')).map((seg) => seg.prefix)).toEqual(['L', 'M', 'R']);
    expect(segmentsForStack(normalizeStack('1x4')).map((seg) => seg.prefix)).toEqual(['T0', 'T1', 'T2', 'T3']);
    expect(segmentsForStack(normalizeStack('2x2')).map((seg) => seg.prefix)).toEqual(QUAD_ORDER);
  });

  it('omits the selected quadrant for 1x2+1', () => {
    expect(quadrantSegments(normalizeStack({ topology: '1x2+1', missing: 'TL' })).map((seg) => seg.prefix)).toEqual([
      'TR',
      'BL',
      'BR',
    ]);
    expect(quadrantSegments(normalizeStack({ topology: '1x2+1', missing: 'BR' })).map((seg) => seg.prefix)).toEqual([
      'TL',
      'TR',
      'BL',
    ]);
  });
});

describe('buildHexGeometry', () => {
  it('builds 124 hexes, lookup maps, viewBox and borders for 2x2', () => {
    const stack = normalizeStack('2x2');
    const geometry = buildHexGeometry(stack);
    expect(geometry.hexes).toHaveLength(124);
    expect(geometry.hexById.size).toBe(124);
    expect(geometry.hexByAxial.size).toBe(124);
    expect(geometry.viewBox.split(' ')).toHaveLength(4);
    expect(geometry.borderEdges.length).toBeGreaterThan(0);
    for (const hex of geometry.hexes) {
      expect(hex.verts).toHaveLength(6);
      expect(hex.q).toBe(Math.round(hex.q));
      expect(hex.r).toBe(Math.round(hex.r));
    }
  });

  it('builds 93 hexes for compact stacks and respects rotation', () => {
    const defaultStack = normalizeStack({ topology: '1x3', rot: 0, level: 'auto' });
    const rotatedStack = normalizeStack({ topology: '1x3', rot: 60, level: 'auto' });
    const a = buildHexGeometry(defaultStack);
    const b = buildHexGeometry(rotatedStack);
    expect(a.hexes).toHaveLength(93);
    expect(b.hexes).toHaveLength(93);
    expect(a.viewBox).not.toBe(b.viewBox);
    expect(a.hexById.get('L0')?.dslId).toBe('T0.0');
  });
});
