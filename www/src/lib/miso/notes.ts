import type { MusicPreset, NoteMap } from './types';

export interface HexPitchInput {
  keyId: string;
  row: number;
  col: number;
}

export const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export function noteNameFromMidi(midi: unknown): string {
  if (midi == null || !Number.isFinite(Number(midi))) return '';
  const n = Math.round(Number(midi));
  return `${NOTE_NAMES[((n % 12) + 12) % 12]}${Math.floor(n / 12) - 1}`;
}

const NOTE_BASE: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

export function midiFromNoteName(text: unknown): number | null {
  const trimmed = String(text ?? '').trim();
  if (/^\d{1,3}$/.test(trimmed)) {
    const n = Number(trimmed);
    return n >= 0 && n <= 127 ? n : null;
  }
  const match = /^([A-Ga-g])([#b]?)(-?\d+)$/.exec(trimmed);
  if (!match) return null;
  const base = NOTE_BASE[match[1].toUpperCase()];
  const accidental = match[2] === '#' ? 1 : match[2] === 'b' ? -1 : 0;
  const octave = Number(match[3]);
  const midi = (octave + 1) * 12 + base + accidental;
  return Number.isFinite(midi) && midi >= 0 && midi <= 127 ? midi : null;
}

export const MUSIC_PRESET_DSL: Record<MusicPreset, string> = {
  wicki: 'wicki-hayden',
  bosanquet: 'bosanquet',
  harmonic: 'harmonic-table',
  qwerty: 'qwerty',
};

export const MUSIC_PRESET_ALIASES: Record<string, MusicPreset> = {
  wicki: 'wicki',
  'wicki-hayden': 'wicki',
  wickihayden: 'wicki',
  bosanquet: 'bosanquet',
  harmonic: 'harmonic',
  'harmonic-table': 'harmonic',
  harmonictable: 'harmonic',
  qwerty: 'qwerty',
  'piano-qwerty': 'qwerty',
  piano: 'qwerty',
  pianoqwerty: 'qwerty',
};

export function normalizeMusicPreset(value: unknown): MusicPreset | null {
  const key = String(value ?? '').trim().toLowerCase();
  return MUSIC_PRESET_ALIASES[key] ?? null;
}

export function musicPresetToDsl(kind: unknown): string {
  const preset = normalizeMusicPreset(kind);
  return preset ? MUSIC_PRESET_DSL[preset] : 'custom';
}

export function foldMidi(step: number): number {
  return 60 + ((((step + 18) % 36) + 36) % 36) - 18;
}

function notesFromFoldedSteps(
  hexList: readonly HexPitchInput[],
  stepFn: (hex: HexPitchInput) => number,
): NoteMap {
  const steps = hexList.map(stepFn);
  const anchor = Math.round(steps.reduce((sum, value) => sum + value, 0) / Math.max(1, steps.length));
  const notes: NoteMap = {};
  hexList.forEach((hex, index) => {
    notes[hex.keyId] = foldMidi(steps[index] - anchor);
  });
  return notes;
}

export function qwertySemitoneForHex(hex: HexPitchInput): number {
  const whiteScale = [0, 2, 4, 5, 7, 9, 11];
  const mod = (v: number, d: number) => ((v % d) + d) % d;
  const degree = hex.col - 1;
  const white = whiteScale[mod(degree, 7)] + 12 * Math.floor(degree / 7);
  const row = hex.row;
  if (row === 6) return white;
  if (row === 5) return white + 1;
  if (row === 7) return white - 12;
  if (row < 5) return white + 1 + (5 - row) * 12;
  return white - 12 - (row - 7) * 12;
}

export function notesPresetFor(hexList: readonly HexPitchInput[], kind: string): NoteMap {
  if (kind === 'qwerty') {
    const notes: NoteMap = {};
    hexList.forEach((hex) => {
      notes[hex.keyId] = foldMidi(qwertySemitoneForHex(hex));
    });
    return notes;
  }
  if (kind === 'bosanquet') return notesFromFoldedSteps(hexList, (hex) => 7 * hex.col + 2 * hex.row);
  if (kind === 'harmonic') return notesFromFoldedSteps(hexList, (hex) => 4 * hex.col + 3 * hex.row);
  return notesFromFoldedSteps(hexList, (hex) => 2 * hex.col + hex.row);
}
