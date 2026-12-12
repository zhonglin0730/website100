import {test} from 'node:test';
import assert from 'node:assert/strict';
import {drawPhotoChart, photoPng} from '../src/assets/photo-chart.mjs';
import {quantizePhoto} from '../src/assets/photo-pattern.mjs';

function fakeCanvas() {
  const calls = {text: [], lines: [], rectangles: []};
  const context = {
    fillRect: (x, y, width, height) => calls.rectangles.push({x, y, width, height, fillStyle: context.fillStyle}),
    strokeRect() {},
    beginPath() {},
    moveTo: (x, y) => { context.start = [x, y]; },
    lineTo: (x, y) => { context.end = [x, y]; },
    stroke: () => calls.lines.push({start: context.start, end: context.end, width: context.lineWidth}),
    fillText: (text, x, y) => calls.text.push({text, x, y, font: context.font}),
    getImageData: (x, y, width, height) => ({width, height}),
    putImageData: data => { calls.copied = data; },
  };
  return {width: 0, height: 0, getContext: () => context, calls};
}

const pattern = {width: 40, height: 50, palette: [{symbol: 'A', hex: '#123456', rgb: [18,52,86], count: 2000}], indices: new Uint8Array(2000)};

test('canvas chart draws every symbol and marks global tenth-stitch lines', () => {
  const canvas = fakeCanvas();
  drawPhotoChart(canvas, pattern, {startX: 30, startY: 35, columns: 10, rows: 15});
  assert.equal(canvas.width, 10 * 22 + 52);
  assert.equal(canvas.height, 15 * 22 + 52);
  assert.equal(canvas.calls.text.filter(call => call.text === 'A').length, 150);
  assert.ok(canvas.calls.text.some(call => call.text === '31'));
  assert.ok(canvas.calls.text.some(call => call.text === '40'));
  assert.ok(canvas.calls.text.some(call => call.text === '36'));
  assert.ok(canvas.calls.text.some(call => call.text === '50'));
  assert.ok(canvas.calls.lines.some(line => line.width === 1.8 && line.start[1] === 38 + 5 * 22));
  assert.ok(canvas.calls.text.filter(call => call.text === 'A').every(call => call.font.startsWith('14px')));
});

test('PNG drawing retains the complete chart and includes the size and colour key', () => {
  const canvas = fakeCanvas();
  const result = photoPng(pattern, '40 × 50 stitches · 14-count', {createElement: () => canvas});
  assert.equal(result, canvas);
  assert.equal(canvas.calls.copied.width, 40 * 22 + 52);
  assert.equal(canvas.calls.copied.height, 50 * 22 + 52);
  assert.ok(canvas.height > canvas.calls.copied.height);
  assert.ok(canvas.calls.text.some(call => call.text.includes('40 × 50 stitches')));
  assert.ok(canvas.calls.text.some(call => call.text.includes('#123456') && call.text.includes('RGB 18, 52, 86') && call.text.includes('2000 stitches')));
});

for (const {width, scale} of [{width: 20, scale: 1}, {width: 80, scale: 1812 / 900}, {width: 200, scale: 3}]) {
  for (const colorCount of [1, 30]) {
    test(`PNG footer scales to ${width} stitches with ${colorCount} key rows without overlap or clipping`, () => {
      const indices = Uint8Array.from({length: width * width}, (_, index) => index % colorCount);
      const palette = Array.from({length: colorCount}, (_, index) => ({
        symbol: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123'[index],
        hex: `#${(index * 0x080808).toString(16).padStart(6, '0')}`,
        rgb: [index * 8, index * 8, index * 8],
        count: Math.ceil((indices.length - index) / colorCount),
      }));
      const sizeText = `${width} × ${width} stitches · 14-count`;
      const canvas = photoPng({width, height: width, palette, indices}, sizeText, {createElement: () => fakeCanvas()});
      const chartHeight = width * 22 + 52;
      assert.equal(canvas.width, Math.max(width * 22 + 52, 640));
      assert.deepEqual(canvas.calls.copied, {width: width * 22 + 52, height: chartHeight});
      assert.equal(canvas.height, chartHeight + Math.ceil((110 + colorCount * 30) * scale));

      const footer = canvas.calls.text.filter(call => call.y > chartHeight);
      const [title, sizeLine, note, ...keyRows] = footer;
      assert.equal(title.text, 'StitchShelf photo pattern');
      assert.equal(title.font, `bold ${18 * scale}px Arial, sans-serif`);
      assert.ok(footer.slice(1).every(call => call.font === `${14 * scale}px Arial, sans-serif`));
      assert.deepEqual(footer.slice(0, 3).map(call => [call.x, call.y]),
        [30, 55, 78].map(offset => [24 * scale, chartHeight + offset * scale]));
      assert.equal(sizeLine.text, sizeText);
      assert.equal(note.text, 'Every square is one stitch. Transparency becomes white. HEX/RGB colours.');
      assert.equal(keyRows.length, colorCount);
      assert.deepEqual(keyRows.map(call => call.text), palette.map(color =>
        `${color.symbol}    ${color.hex}    RGB ${color.rgb.join(', ')}    ${color.count} stitches`));

      const swatches = canvas.calls.rectangles.filter(call => call.y > chartHeight);
      assert.equal(swatches.length, colorCount);
      swatches.forEach((swatch, index) => {
        const y = chartHeight + (100 + index * 30) * scale;
        assert.deepEqual(swatch, {x: 24 * scale, y, width: 20 * scale, height: 20 * scale, fillStyle: palette[index].hex});
        assert.equal(keyRows[index].x, 58 * scale);
        assert.equal(keyRows[index].y, y + 16 * scale);
        assert.ok(keyRows[index].y - 14 * scale >= swatch.y);
        assert.ok(swatch.y >= note.y + 14 * scale);
        assert.ok(swatch.y + swatch.height <= canvas.height);
        assert.ok(keyRows[index].y + 14 * scale <= canvas.height);
      });
      assert.ok(swatches.slice(1).every((swatch, index) => swatch.y > swatches[index].y + swatches[index].height));
      assert.ok(keyRows.slice(1).every((row, index) => row.y - keyRows[index].y > 20 * scale));
    });
  }
}

test('the page colour key, PNG and print tile share the merged photo palette', () => {
  const pixels = Uint8ClampedArray.from({length: 40 * 50 * 4}, (_, index) => {
    const stitch = Math.floor(index / 4);
    const rgba = stitch < 698 ? [239, 200, 60, 255]
      : stitch < 737 ? [238, 201, 61, 255] : [255, 255, 255, 255];
    return rgba[index % 4];
  });
  const pattern = quantizePhoto(pixels, 40, 50, 12);
  assert.deepEqual(pattern.palette.map(color => [color.hex, color.symbol, color.count]), [
    ['#EFC83C', 'A', 737], ['#FFFFFF', 'B', 1263],
  ]);

  function toLab(rgb) {
    const [red, green, blue] = rgb.map(value => {
      const channel = value / 255;
      return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    });
    const xyz = [
      (0.4124564 * red + 0.3575761 * green + 0.1804375 * blue) / 0.95047,
      0.2126729 * red + 0.7151522 * green + 0.0721750 * blue,
      (0.0193339 * red + 0.1191920 * green + 0.9503041 * blue) / 1.08883,
    ];
    const delta = 6 / 29;
    const [x, y, z] = xyz.map(value => value > delta ** 3 ? Math.cbrt(value) : value / (3 * delta ** 2) + 4 / 29);
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
  }
  const labs = pattern.palette.map(color => toLab(color.rgb));
  for (let first = 0; first < labs.length; first++) {
    for (let second = first + 1; second < labs.length; second++) {
      const deltaE = Math.hypot(...labs[first].map((value, channel) => value - labs[second][channel]));
      assert.ok(deltaE >= 3, 'The page palette must contain no CIE76 near-duplicates');
    }
  }

  const png = photoPng(pattern, '40 × 50 stitches · 14-count', {createElement: () => fakeCanvas()});
  const keyRows = png.calls.text.filter(call => call.y > png.calls.copied.height && call.text.includes('    RGB '));
  assert.equal(keyRows.length, pattern.palette.length);
  assert.deepEqual(keyRows.map(call => call.text), pattern.palette.map(color =>
    `${color.symbol}    ${color.hex}    RGB ${color.rgb.join(', ')}    ${color.count} stitches`));
  const swatches = png.calls.rectangles.filter(call => call.y > png.calls.copied.height);
  assert.deepEqual(swatches.map(call => call.fillStyle), pattern.palette.map(color => color.hex));
  assert.ok(png.calls.text.some(call => call.text === 'StitchShelf photo pattern'));
  assert.ok(png.calls.text.every(call => !call.text.includes('#EEC93D')));
  assert.ok(png.calls.rectangles.every(call => call.fillStyle !== '#EEC93D'));

  const tile = fakeCanvas();
  const options = {startX: 30, startY: 0, columns: 10, rows: 35};
  drawPhotoChart(tile, pattern, options);
  const tileColors = [];
  for (let y = 0; y < options.rows; y++) {
    for (let x = 0; x < options.columns; x++) {
      tileColors.push(pattern.palette[pattern.indices[(options.startY + y) * pattern.width + options.startX + x]]);
    }
  }
  const cells = tile.calls.rectangles.filter(call => call.width === 22 && call.height === 22);
  const symbols = tile.calls.text.filter(call => call.font === '14px Arial, sans-serif');
  assert.equal(cells.length, options.columns * options.rows);
  assert.equal(symbols.length, cells.length);
  assert.deepEqual(cells.map(call => call.fillStyle), tileColors.map(color => color.hex));
  assert.deepEqual(symbols.map(call => call.text), tileColors.map(color => color.symbol));
});

test('exported supply lines keep combined codes, cut dimensions and all printed area inside the PNG', () => {
  const palette = [
    {...pattern.palette[0], count: 1900, code:'Saffron 2'},
    {...pattern.palette[0], count: 100, symbol:'B', code:'Saffron 2'}
  ];
  const plan = {cut:'Cut 20 cm', note:'2 strands', total:1, rows:[
    {...palette[0],estimate:'Combined · 45.1 m · 1 skein'},
    {...palette[1],estimate:'Included with A'}
  ]};
  const canvas = photoPng({...pattern,palette},'40 × 50 stitches',{createElement: () => fakeCanvas()},plan);
  const lines = canvas.calls.text.filter(t => t.y > canvas.calls.copied.height);
  assert.ok(lines.some(t => t.text === plan.cut));
  assert.ok(lines.some(t => t.text.includes('Saffron 2') && t.text.includes('Combined')));
  assert.ok(lines.some(t => t.text.includes('Included with A')));
  assert.ok(lines.every(t => t.y < canvas.height - 10));
});
