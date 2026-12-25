import type { Action, MisoConfig } from './types';

export interface MisoController {
  getConfig(): MisoConfig | null;
  setConfig(config: MisoConfig): void;
  subscribeConfig(listener: (config: MisoConfig) => void): () => void;
  getMode(): Action;
  setMode(mode: Action): void;
  subscribeMode(listener: (mode: Action) => void): () => void;
  requestDslExport(): void;
  onDslExportRequested(listener: () => void): () => void;
}

const CONTROLLER_KEY = '__misoControllerV1';

declare global {
  interface Window {
    __misoControllerV1?: MisoController;
  }
}

export function getMisoController(): MisoController {
  const existing = window[CONTROLLER_KEY];
  if (existing) return existing;

  let config: MisoConfig | null = null;
  let mode: Action = 'play';
  const configListeners = new Set<(config: MisoConfig) => void>();
  const modeListeners = new Set<(mode: Action) => void>();
  const dslListeners = new Set<() => void>();

  const controller: MisoController = {
    getConfig: () => config,
    setConfig(next) {
      config = next;
      configListeners.forEach((listener) => listener(next));
    },
    subscribeConfig(listener) {
      configListeners.add(listener);
      return () => configListeners.delete(listener);
    },
    getMode: () => mode,
    setMode(next) {
      mode = next;
      modeListeners.forEach((listener) => listener(next));
    },
    subscribeMode(listener) {
      modeListeners.add(listener);
      return () => modeListeners.delete(listener);
    },
    requestDslExport() {
      dslListeners.forEach((listener) => listener());
    },
    onDslExportRequested(listener) {
      dslListeners.add(listener);
      return () => dslListeners.delete(listener);
    },
  };

  window[CONTROLLER_KEY] = controller;
  return controller;
}
