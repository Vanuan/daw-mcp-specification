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

  it('draws segment borders only on real segment boundaries', () => {
    const stacks = [
      normalizeStack('2x2'),
      normalizeStack({ topology: '1x3', rot: 60, level: 'auto' }),
      normalizeStack({ topology: '1x4', rot: 120, level: 'auto' }),
      normalizeStack({ topology: '1x2+1', missing: 'TL' }),
    ];
    const fmt = (value: number) => {
      const rounded = Math.round(value * 100) / 100;
      return (rounded === 0 ? 0 : rounded).toFixed(2);
    };
    const edgeKey = (x1: number, y1: number, x2: number, y2: number) => {
      const a = `${fmt(x1)},${fmt(y1)}`;
      const b = `${fmt(x2)},${fmt(y2)}`;
      return a < b ? `${a}|${b}` : `${b}|${a}`;
    };
    stacks.forEach((stack) => {
      const geometry = buildHexGeometry(stack);
      const owners = new Map<string, string[]>();
      geometry.hexes.forEach((hex) => {
        for (let i = 0; i < 6; i += 1) {
          const p1 = hex.verts[i];
          const p2 = hex.verts[(i + 1) % 6];
          const key = edgeKey(p1.x, p1.y, p2.x, p2.y);
          const list = owners.get(key) ?? [];
          list.push(hex.keyId);
          owners.set(key, list);
        }
      });
      const expected = new Set<string>();
      owners.forEach((ids, key) => {
        const segIds = new Set(ids.map((id) => geometry.hexById.get(id)!.segId));
        if (ids.length < 2 || segIds.size > 1) expected.add(key);
      });
      const actual = new Set<string>();
      geometry.borderEdges.forEach((edge) => {
        actual.add(edgeKey(edge.x1, edge.y1, edge.x2, edge.y2));
      });
      expect(actual.size).toBeGreaterThan(0);
      expect(actual).toEqual(expected);
    });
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
