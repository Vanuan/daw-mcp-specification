import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getMisoController } from '../../src/lib/miso/store';
import type { MisoConfig } from '../../src/lib/miso/types';

const config = { mode: 'play', tuning: 12 } as MisoConfig;

describe('getMisoController', () => {
  beforeEach(() => {
    vi.stubGlobal('window', {});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns a singleton stored on window', () => {
    expect(getMisoController()).toBe(getMisoController());
  });

  it('publishes config snapshots to subscribers and supports unsubscribe', () => {
    const controller = getMisoController();
    const seen: MisoConfig[] = [];
    const unsubscribe = controller.subscribeConfig((next) => seen.push(next));

    controller.setConfig(config);
    expect(controller.getConfig()).toBe(config);
    expect(seen).toEqual([config]);

    unsubscribe();
    controller.setConfig({ ...config, tuning: 31 });
    expect(seen).toEqual([config]);
  });

  it('publishes mode changes and DSL export requests', () => {
    const controller = getMisoController();
    const modes: string[] = [];
    let exports = 0;
    controller.subscribeMode((mode) => modes.push(mode));
    controller.onDslExportRequested(() => {
      exports += 1;
    });

    controller.setMode('remap');
    expect(controller.getMode()).toBe('remap');
    controller.requestDslExport();
    expect(modes).toEqual(['remap']);
    expect(exports).toBe(1);
  });
});
