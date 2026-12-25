export type StackTopology = '1x3' | '1x4' | '1x2+1' | '2x2';
export type StackRotation = 0 | 60 | 120;
export type StackLevel = 'auto' | 'none';
export type Quadrant = 'TL' | 'TR' | 'BL' | 'BR';

export interface StackConfig {
  topology: StackTopology;
  rot: StackRotation;
  level: StackLevel;
  missing: Quadrant;
}

export interface StackInput {
  topology?: unknown;
  rot?: unknown;
  level?: unknown;
  missing?: unknown;
}

export type Action = 'play' | 'remap';
export type Domain = 'music' | 'qwerty' | 'colors';
export type MappingTarget = 'notes' | 'qwerty' | 'colors';
export type MusicPreset = 'wicki' | 'bosanquet' | 'harmonic' | 'qwerty';
export type MusicPresetSetting = MusicPreset | 'custom';
export type ColorPreset = 'rainbow' | 'wave' | 'heat' | 'segments' | 'solid';
export type ColorPresetSetting = ColorPreset | 'custom';
export type TypingColorPreset = 'default' | 'pastel' | 'ocean' | 'sunset' | 'mono' | 'neon';
export type TypingColorPresetSetting = TypingColorPreset | 'custom';
export type ColorAnimationType =
  | 'static'
  | 'breathe'
  | 'pulse'
  | 'wave'
  | 'rainbow'
  | 'chase'
  | 'ripple'
  | 'text'
  | 'spectrum'
  | 'fire'
  | 'life'
  | 'boot';
export interface ColorAnimation {
  type: ColorAnimationType;
  speed: number;
  text?: string;
  textMode?: 'marquee' | 'flash';
  fg?: string;
  bg?: string;
  holdMs?: number;
  fadeMs?: number;
}
export type Tuning = 12 | 19 | 22 | 31 | 53;

export interface Point {
  x: number;
  y: number;
}

export interface MisoHex {
  keyId: string;
  dslId: string;
  localIdx: number;
  segId: number;
  segName: string;
  segPrefix: string;
  segFill: string;
  q: number;
  r: number;
  cx: number;
  cy: number;
  rotY: number;
  verts: Point[];
  row: number;
  col: number;
}

export interface MisoConfig {
  stack: StackConfig;
  directive: string;
  topology: StackTopology;
  tileCount: number;
  keyCount: number;
  viewBox: string;
  hexes: MisoHex[];
  qwerty: Record<string, string>;
  qwertyAccents: Record<string, string>;
  notes: Record<string, number>;
  colors: Record<string, string>;
  colorPreset: ColorPresetSetting;
  colorAnimation: ColorAnimation;
  colorBrightness: number;
  layerName: string;
  layerIndex: number;
  layerNames: string[];
  mappingTarget: MappingTarget;
  domain: Domain;
  mode: Action;
  musicPreset: MusicPresetSetting;
  preset: string;
  tuning: Tuning;
}

export type LayerMap = Record<string, string>;
export type AccentMap = Record<string, string>;
export type NoteMap = Record<string, number>;
export type ColorMap = Record<string, string>;

export interface MisoStateOptions {
  showTint: boolean;
  showIds: boolean;
  showCoords: boolean;
  highlightEmpty: boolean;
  showBorders: boolean;
}

export interface MisoState {
  activeLayer: number;
  layerNames: string[];
  layers: LayerMap[];
  accents: AccentMap[];
  notes: NoteMap;
  musicPreset: MusicPresetSetting;
  typingColorPreset: TypingColorPresetSetting;
  colors: ColorMap;
  colorPreset: ColorPresetSetting;
  colorAnimation: ColorAnimation;
  colorBrightness: number;
  options: MisoStateOptions;
}
