import { describe, expect, it } from 'vitest';
import {
  foldMidi,
  midiFromNoteName,
  musicPresetToDsl,
  normalizeMusicPreset,
  noteNameFromMidi,
  notesPresetFor,
  qwertySemitoneForHex,
} from '../../src/lib/miso/notes';

function hexes(count = 31) {
  return Array.from({ length: count }, (_, index) => ({
    keyId: `K${index}`,
    row: Math.floor(index / 7),
    col: index % 7,
  }));
}

describe('note conversion', () => {
  it('converts MIDI values and note names', () => {
    expect(noteNameFromMidi(60)).toBe('C4');
    expect(noteNameFromMidi(69)).toBe('A4');
    expect(noteNameFromMidi(null)).toBe('');
    expect(midiFromNoteName('C4')).toBe(60);
    expect(midiFromNoteName('F#3')).toBe(54);
    expect(midiFromNoteName('Bb2')).toBe(46);
    expect(midiFromNoteName('60')).toBe(60);
    expect(midiFromNoteName('128')).toBeNull();
    expect(midiFromNoteName('H4')).toBeNull();
  });

  it('folds steps into a 36-semitone window around middle C', () => {
    expect(foldMidi(0)).toBe(60);
    expect(foldMidi(36)).toBe(60);
    expect(foldMidi(17)).toBe(77);
    expect(foldMidi(18)).toBe(42);
    expect(foldMidi(-18)).toBe(42);
  });

  it('places QWERTY semitones from row/column', () => {
    expect(qwertySemitoneForHex({ keyId: 'a', row: 6, col: 1 })).toBe(0);
    expect(qwertySemitoneForHex({ keyId: 'b', row: 5, col: 1 })).toBe(1);
    expect(qwertySemitoneForHex({ keyId: 'c', row: 7, col: 1 })).toBe(-12);
  });
});

describe('music presets', () => {
  it('normalizes preset names and aliases', () => {
    expect(normalizeMusicPreset('Wicki-Hayden')).toBe('wicki');
    expect(normalizeMusicPreset('harmonic-table')).toBe('harmonic');
    expect(normalizeMusicPreset('piano-qwerty')).toBe('qwerty');
    expect(normalizeMusicPreset('custom')).toBeNull();
    expect(musicPresetToDsl('wicki')).toBe('wicki-hayden');
    expect(musicPresetToDsl('custom')).toBe('custom');
  });

  it.each(['wicki', 'bosanquet', 'harmonic', 'qwerty'])('builds a note for every key with %s', (preset) => {
    const list = hexes();
    const notes = notesPresetFor(list, preset);
    expect(Object.keys(notes)).toHaveLength(list.length);
    for (const midi of Object.values(notes)) {
      expect(Number.isInteger(midi)).toBe(true);
      expect(midi).toBeGreaterThanOrEqual(0);
      expect(midi).toBeLessThanOrEqual(127);
    }
  });

  it('produces the QWERTY preset note for the home-row root', () => {
    const notes = notesPresetFor([{ keyId: 'root', row: 6, col: 1 }], 'qwerty');
    expect(notes.root).toBe(60);
  });
});
