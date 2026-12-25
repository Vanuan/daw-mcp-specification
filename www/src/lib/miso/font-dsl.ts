export interface HexFontGlyph {
  rows: number[][];
  width: number;
  height: number;
}

export interface HexFont {
  name: string;
  height: number;
  tracking: number;
  glyphs: Record<string, HexFontGlyph>;
}

export interface ParsedFontDsl {
  font: HexFont;
  warnings: string[];
}

function weightForChar(ch: string): number | null {
  if (ch === '.' || ch === '_' || ch === '0') return 0;
  if (ch >= '1' && ch <= '9') return Number(ch) / 10;
  if (ch === '@' || ch === '#' || ch === 'X' || ch === 'x') return 1;
  return null;
}

function charForWeight(weight: number): string {
  const n = Math.max(0, Math.min(1, weight));
  if (n <= 0) return '.';
  if (n >= 0.95) return '@';
  return String(Math.max(1, Math.min(9, Math.round(n * 10))));
}

function normalizeGlyphKey(token: string): string {
  const cleaned = token.trim().replace(/^["']|["']$/g, '');
  if (!cleaned) return ' ';
  if (cleaned.toLowerCase() === 'space') return ' ';
  return cleaned[0].toUpperCase();
}

export function parseFontDsl(text: string): ParsedFontDsl {
  const warnings: string[] = [];
  const glyphs: Record<string, HexFontGlyph> = {};
  let name = 'custom';
  let height = 0;
  let tracking = 1;
  let currentKey: string | null = null;
  let currentRows: number[][] = [];

  const flushGlyph = () => {
    if (!currentKey) return;
    const width = currentRows.reduce((max, row) => Math.max(max, row.length), 0);
    glyphs[currentKey] = { rows: currentRows.map((row) => [...row]), width, height: currentRows.length };
    currentKey = null;
    currentRows = [];
  };

  text.split(/\r?\n/).forEach((rawLine) => {
    const line = rawLine.trim();
    if (!line || line.startsWith('#') || line.startsWith('//')) return;
    const directive = /^@(font|height|tracking|glyph)\b(.*)$/i.exec(line);
    if (directive) {
      const key = directive[1].toLowerCase();
      const value = directive[2].trim();
      if (key === 'font') {
        flushGlyph();
        name = value || 'custom';
      } else if (key === 'height') {
        flushGlyph();
        const n = Number(value);
        if (Number.isInteger(n) && n > 0) height = n;
        else warnings.push(`@height: Invalid height "${value}".`);
      } else if (key === 'tracking') {
        flushGlyph();
        const n = Number(value);
        if (Number.isInteger(n) && n >= 0) tracking = n;
        else warnings.push(`@tracking: Invalid tracking "${value}".`);
      } else if (key === 'glyph') {
        if (!value) {
          warnings.push('@glyph: Missing glyph character.');
          return;
        }
        flushGlyph();
        currentKey = normalizeGlyphKey(value);
      }
      return;
    }
    if (!currentKey) {
      warnings.push(`Ignoring row outside @glyph: "${line}"`);
      return;
    }
    const compact = line.replace(/[\s|,]/g, '');
    const row: number[] = [];
    for (const ch of compact) {
      const weight = weightForChar(ch);
      if (weight == null) {
        warnings.push(`@glyph ${currentKey}: Unsupported weight "${ch}".`);
        row.push(0);
      } else {
        row.push(weight);
      }
    }
    currentRows.push(row);
  });
  flushGlyph();

  if (!height) {
    height = Math.max(1, ...Object.values(glyphs).map((glyph) => glyph.rows.length));
  }
  Object.values(glyphs).forEach((glyph) => {
    while (glyph.rows.length < height) glyph.rows.push([]);
    if (glyph.rows.length > height) glyph.rows = glyph.rows.slice(0, height);
    glyph.height = height;
    glyph.width = glyph.rows.reduce((max, row) => Math.max(max, row.length), 0);
  });

  return { font: { name, height, tracking, glyphs }, warnings };
}

export function serializeFontDsl(font: HexFont): string {
  const lines: string[] = [
    '# MISO Hex Font DSL v1',
    '# weights: . 0 = empty, 1-9 = 10%-90%, @ = 100%',
    `@font ${font.name}`,
    `@height ${font.height}`,
    `@tracking ${font.tracking}`,
  ];
  Object.keys(font.glyphs)
    .sort((a, b) => a.localeCompare(b))
    .forEach((key) => {
      const glyph = font.glyphs[key];
      lines.push('', `@glyph ${key === ' ' ? 'space' : key}`);
      for (let row = 0; row < font.height; row += 1) {
        const cells = glyph.rows[row] ?? [];
        const width = Math.max(glyph.width, cells.length);
        let out = '';
        for (let col = 0; col < width; col += 1) out += charForWeight(cells[col] ?? 0);
        lines.push(out);
      }
    });
  return lines.join('\n');
}

export const MISO_HEX_FONT_DSL = `# MISO Hex Font DSL v1
@font miso-hex-display
@height 9
@tracking 1

@glyph A
.3@3.
4.@.4
@...@
@...@
@...@
@@@@@
@...@
@...@
@...@

@glyph B
3@@@3
@...@
@...@
@...@
3@@@3
@...@
@...@
@...@
3@@@3

@glyph C
.3@@3
4...4
@....
@....
@....
@....
@....
4...4
.3@@3

@glyph D
3@@3.
@..4@
@...@
@...@
@...@
@...@
@...@
@..4@
3@@3.

@glyph E
3@@@@
@....
@....
@....
@@@@.
@....
@....
@....
3@@@@

@glyph F
3@@@@
@....
@....
@....
@@@@.
@....
@....
@....
@....

@glyph G
.3@@3
4...4
@....
@....
@.@@@
@...@
@...@
4...4
.3@@3

@glyph H
@...@
@...@
@...@
@...@
@@@@@
@...@
@...@
@...@
@...@

@glyph I
3@3
.@.
.@.
.@.
.@.
.@.
.@.
.@.
3@3

@glyph J
3@@@3
...@.
...@.
...@.
...@.
...@.
@..@.
4..@4
.3@@.

@glyph K
@...@
@..@.
@.@..
@@...
@@...
@.@..
@..@.
@...@
@...@

@glyph L
@....
@....
@....
@....
@....
@....
@....
@....
3@@@@

@glyph M
@...@
@@.@@
@.@.@
@...@
@...@
@...@
@...@
@...@
@...@

@glyph N
@...@
@@..@
@.@.@
@..@@
@...@
@...@
@...@
@...@
@...@

@glyph O
.3@3.
4...4
@...@
@...@
@...@
@...@
@...@
4...4
.3@3.

@glyph P
3@@3.
@...@
@...@
@...@
3@@3.
@....
@....
@....
@....

@glyph Q
.3@3.
4...4
@...@
@...@
@...@
@...@
@.4.@
4..@@
.3@@4

@glyph R
3@@3.
@...@
@...@
@...@
3@@3.
@.@..
@..@.
@...@
@...@

@glyph S
.3@@3
4...4
@....
4....
.3@@3
....4
....@
4...4
3@@3.

@glyph T
3@@@3
..@..
..@..
..@..
..@..
..@..
..@..
..@..
..@..

@glyph U
@...@
@...@
@...@
@...@
@...@
@...@
@...@
4...4
.3@3.

@glyph V
@...@
@...@
@...@
@...@
@...@
4...4
4...4
.3.3.
..@..

@glyph W
@...@
@...@
@...@
@...@
@...@
@.@.@
@.@.@
@@.@@
4...4

@glyph X
@...@
4...4
.@.@.
.4.4.
..@..
.4.4.
.@.@.
4...4
@...@

@glyph Y
@...@
4...4
.@.@.
.4.4.
..@..
..@..
..@..
..@..
..@..

@glyph Z
3@@@@
....4
...4.
..4..
.4...
4....
@....
@...5
3@@@@

@glyph 0
.3@3.
4...4
@...@
@...@
@...@
@...@
@...@
4...4
.3@3.

@glyph 1
..@..
.@@..
..@..
..@..
..@..
..@..
..@..
..@..
3@@@3

@glyph 2
.3@3.
4...4
....@
....4
...4.
..4..
.4...
4....
3@@@@

@glyph 3
.3@3.
4...4
....@
...4.
..@@.
....4
....@
4...4
.3@3.

@glyph 4
...4@
..@.@
.@..@
@...@
@@@@@
....@
....@
....@
....@

@glyph 5
3@@@@
@....
@....
3@@3.
....4
....@
....@
4...4
.3@3.

@glyph 6
.3@3.
4...4
@....
@....
3@@3.
@...@
@...@
4...4
.3@3.

@glyph 7
3@@@@
4...4
....@
...4.
...@.
..@..
..@..
..@..
..@..

@glyph 8
.3@3.
4...4
@...@
4...4
.3@3.
4...4
@...@
4...4
.3@3.

@glyph 9
.3@3.
4...4
@...@
4...4
.3@@@
....@
....@
4...4
.3@3.

@glyph space
..
..
..
..
..
..
..
..
..

@glyph !
.@.
.@.
.@.
.@.
.@.
.@.
...
.@.
.@.

@glyph ?
.3@3.
4...4
....@
...4.
..4..
..@..
.....
..4..
..@..

@glyph .
...
...
...
...
...
...
...
.@.
.@.

@glyph :
...
.@.
.@.
...
...
.@.
.@.
...
...

@glyph -
.....
.....
.....
.3@3.
.....
.....
.....
.....
.....

@glyph +
.....
..@..
..@..
3@@@3
..@..
..@..
.....
.....
.....

@glyph /
....@
...4.
...4.
..4..
..@..
.4...
.4...
4....
@....

@glyph '
.@
.@
.@
..
..
..
..
..
..

@glyph ,
...
...
...
...
...
...
.@.
.@.
@..
`;

export const MISO_HEX_WEIGHTED_FONT: HexFont = parseFontDsl(MISO_HEX_FONT_DSL).font;
