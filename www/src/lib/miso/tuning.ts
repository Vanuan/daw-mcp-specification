import type { Tuning } from './types';

export const VALID_TUNINGS = [12, 19, 22, 31, 53] as const;

export function normalizeTuning(value: unknown): Tuning | null {
  const raw = String(value ?? '').trim().toLowerCase().replace(/edo$/, '');
  const n = Number(raw);
  return (VALID_TUNINGS as readonly number[]).includes(n) ? (n as Tuning) : null;
}

export function tuningLabel(value: Tuning): string {
  return `${value}edo`;
}
