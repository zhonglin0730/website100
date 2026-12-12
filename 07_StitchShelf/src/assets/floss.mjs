import {rgbToLab} from './photo-pattern.mjs';
import {fabricSize} from './logic.mjs';

export function parseThreads(text) {
  if (!text.trim()) return [];
  const lines = text.trim().split(/\r?\n/).filter(line => line.trim());
  if (lines.length > 500) throw Error('Use at most 500 thread colours.');
  const codes = new Set();
  return lines.map((line, i) => {
    const entry = line.trim().match(/^(.{1,24}?)\s+#([\da-f]{6})$/i);
    if (!entry) throw Error('Thread row ' + (i + 1) + ' needs a name (up to 24 characters) and a six-digit HEX colour.');
    const [, code, hex] = entry;
    if (codes.has(code.toLowerCase())) throw Error('Repeated thread name on row ' + (i + 1) + '. Give each shade its own name.');
    codes.add(code.toLowerCase());
    const rgb = hex.match(/../g).map(value => parseInt(value, 16));
    return {code, rgb, hex: '#' + hex.toUpperCase(), lab: rgbToLab(rgb)};
  });
}

// Use the nearest available thread for each reduced colour. Identical matches
// must share a single symbol, count and order quantity everywhere.
export function matchThreads(pattern, threads) {
  if (!threads.length) return pattern;
  const palette = [];
  const mapping = pattern.palette.map(source => {
    const lab = rgbToLab(source.rgb);
    let nearest, best = Infinity;
    for (const shade of threads) {
      const distance = lab.reduce((n, v, i) => n + (v - shade.lab[i]) ** 2, 0);
      if (distance < best) { best = distance; nearest = shade; }
    }
    let index = palette.findIndex(color => color.code === nearest.code);
    if (index === -1) {
      index = palette.length;
      const {code, rgb, hex} = nearest;
      palette.push({code, rgb, hex, count: 0, symbol: pattern.palette[index].symbol});
    }
    palette[index].count += source.count;
    return index;
  });
  return {...pattern, palette, indices: pattern.indices.map(i => mapping[i])};
}

const roundedUp = n => (Math.ceil(n * 10 - 1e-9) / 10).toFixed(1);
export function supplies(pattern, count, margin, strands, spare) {
  const cloth = fabricSize(pattern.width, pattern.height, count, margin);
  const cut = 'Cut at least ' + roundedUp(cloth.cutWidth) + ' × ' + roundedUp(cloth.cutHeight)
    + ' cm / ' + roundedUp(cloth.cutWidth / 2.54) + ' × ' + roundedUp(cloth.cutHeight / 2.54)
    + ' in (' + margin + ' cm per side)';
  const rows = pattern.palette.map(color => {
    // Lengths in metres for a single full cross. One set of start/end tails
    // per colour, with adjustable extra for further joins, travel and tension.
    const path = (2 * Math.SQRT2 + 2) * 0.0254 / count;
    const metres = (color.count * path + 0.15) * strands * (1 + spare / 100);
    const skeins = Math.ceil(metres / 48);
    const estimate = roundedUp(metres) + ' m · ' + skeins + (skeins === 1 ? ' skein' : ' skeins');
    return {...color, metres, skeins, estimate};
  });
  const groups = groupThreads(rows);
  for (const group of groups) {
    if (group.symbols.length === 1) continue;
    const first = group.symbols[0];
    const skeins = Math.ceil(group.metres / 48);
    for (const symbol of group.symbols) {
      const row = rows.find(r => r.symbol === symbol);
      row.estimate = symbol === first
        ? 'Combined · ' + roundedUp(group.metres) + ' m · ' + skeins + (skeins === 1 ? ' skein' : ' skeins')
        : 'Included with ' + first;
    }
  }
  const total = groups.reduce((sum, g) => sum + Math.ceil(g.metres / 48), 0);
  return {rows, groups, total, cut, note: strands + ' strand' + (strands > 1 ? 's' : '') + ' per cross · ' + spare + '% extra · 6-strand, 8 m skeins'};
}

function groupThreads(rows) {
  const groups = new Map();
  for (const row of rows) {
    const code = row.code?.trim();
    const key = code ? 'thread:' + code : 'symbol:' + row.symbol;
    if (!groups.has(key)) groups.set(key, {metres: 0, symbols: [], code});
    const group = groups.get(key);
    group.metres += row.metres;
    group.symbols.push(row.symbol);
  }
  return Array.from(groups.values());
}

export function listText(plan, size) {
  return [
    'StitchShelf · photo cross stitch', size, plan.cut, plan.note,
    'Estimates in single-strand metres. Match physical samples first.', '',
    'SHOPPING LIST · same thread names combined',
    ...plan.groups.map(g => '[ ] ' + (g.code || 'Match ' + g.symbols[0]) + ' (' + g.symbols.join(' + ') + ') · '
      + roundedUp(g.metres) + ' m · skeins to buy ' + Math.ceil(g.metres / 48)),
    '', 'SYMBOL KEY',
    ...plan.rows.map(row => [row.symbol, row.hex, 'RGB ' + row.rgb.join(', '), row.count + ' stitches', row.code || 'Unassigned'].join(' · ')),
    '', 'Every square is a full cross. Check fabric, thread coverage and travel with a small sample.',
  ].join('\n');
}
