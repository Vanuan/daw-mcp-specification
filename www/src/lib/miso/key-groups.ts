export const KEY_FUNCTION_GROUPS = {
  Alpha: 'A B C D E F G H I J K L M N O P Q R S T U V W X Y Z'.split(' '),
  Numbers: '1 2 3 4 5 6 7 8 9 0'.split(' '),
  Punctuation: [
    '`', '~', '!', '@', '#', '$', '%', '^', '&', '*', '(', ')', '-', '_', '=', '+',
    '[', ']', '{', '}', '\\', '|', ';', ':', "'", '"', ',', '.', '/', '<', '>', '?', 'ù',
  ],
  Modifiers: [
    'Ctrl', 'Shift', 'Alt', 'Win', 'Fn', 'Tab', 'Caps', 'Bksp', 'Enter', 'Esc', 'Del',
    'Space', 'Ins', 'Menu', 'PrtSc', 'Hyper', 'Super', 'Compose', 'AltGr', 'RAlt', 'RCtrl',
  ],
  Navigation: ['←', '↑', '↓', '→', 'Home', 'End', 'PgUp', 'PgDn', 'Pause'],
  Function: ['F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12'],
  'Media / Blank': [
    'Vol+', 'Vol-', 'Mute', 'Play', 'Next', 'Prev', 'Stop', 'Eject',
    'MO(1)', 'MO(2)', 'MO(3)', 'TO(0)', 'TG(1)', 'Reset', 'Num', 'NP Ent', '_',
  ],
} as const;

export type KeyFunctionGroup = keyof typeof KEY_FUNCTION_GROUPS;

export const KEY_FUNCTION_GROUP_NAMES = Object.keys(KEY_FUNCTION_GROUPS) as KeyFunctionGroup[];

const LABEL_TO_GROUP = new Map<string, KeyFunctionGroup>();
KEY_FUNCTION_GROUP_NAMES.forEach((group) => {
  (KEY_FUNCTION_GROUPS[group] as readonly string[]).forEach((label) => {
    if (!LABEL_TO_GROUP.has(label)) LABEL_TO_GROUP.set(label, group);
  });
});

export function keyFunctionGroup(label: unknown): KeyFunctionGroup | null {
  const raw = String(label ?? '').trim();
  if (!raw) return null;
  const direct = LABEL_TO_GROUP.get(raw);
  if (direct) return direct;
  if (/^[a-z]$/.test(raw)) return LABEL_TO_GROUP.get(raw.toUpperCase()) ?? null;
  return null;
}
