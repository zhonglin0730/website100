import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseThreads, matchThreads, supplies, listText} from '../src/assets/floss.mjs';
import {quantizePhoto} from '../src/assets/photo-pattern.mjs';
import {drawPhotoChart} from '../src/assets/photo-chart.mjs';

const photo = quantizePhoto(Uint8ClampedArray.from([
  255,0,0,255, 180,0,0,255, 15,15,240,255, 255,0,0,255,
]), 4, 1, 3);

test('custom palette requires named shades and rejects ambiguous duplicate names', () => {
  assert.deepEqual(parseThreads(' \n '), []);
  assert.equal(parseThreads('Berry 42 #FF2A31\r\n\n Ocean #4b2391')[0].code, 'Berry 42');
  for (const invalid of ['Red', '#ff0000', 'red #xyzxyz', 'A #111111\na #222222', 'Long'.repeat(7) + ' #123456']) {
    assert.throws(() => parseThreads(invalid));
  }
  assert.throws(() => parseThreads('A #111111\n'.repeat(501)), /500/);
});

test('two source colours mapped to one thread share a symbol, code and count', () => {
  const threads = parseThreads('Berry #FF2222\nSky #1111FF');
  const result = matchThreads(photo, threads);
  assert.deepEqual(result.palette.map(c => c.symbol), ['A', 'B']);
  assert.deepEqual(Array.from(result.indices, i => result.palette[i].code), ['Berry', 'Berry', 'Sky', 'Berry']);
  assert.equal(result.palette.find(c => c.code === 'Berry').count, 3);
  assert.equal(result.palette.find(c => c.code === 'Sky').count, 1);
  assert.equal(photo.palette.length, 3);
  assert.equal(matchThreads(photo, []), photo);
});

test('cut dimensions round upward, and estimates scale by strands and extra, without early rounding', () => {
  const pattern = {width:60, height:40, palette: [{symbol:'A', count:1000}, {symbol:'B', count:1400}]};
  const plan = supplies(pattern, 14, 5, 2, 25);
  assert.equal(plan.cut, 'Cut at least 20.9 × 17.3 cm / 8.3 × 6.8 in (5 cm per side)');
  assert.equal(plan.rows[0].estimate, '22.3 m · 1 skein');
  assert.equal(plan.total, 2);
  assert.equal(supplies(pattern,14,5,6,25).rows[0].skeins, 2);
  assert.equal(supplies(pattern,14,5,3,100).rows[0].skeins, 2);
  assert.ok(supplies(pattern,22,5,3,100).rows[0].metres < supplies(pattern,14,5,3,100).rows[0].metres);
});

test('a saved shopping list and total pool whole-skein estimates only for the same code', () => {
  const plan = supplies(photo, 16, 6, 2, 0);
  assert.equal(plan.total, 3);
  const labelled = {...photo, palette: photo.palette.map((row, i) => ({...row, code:i === 0 ? 'Ocean 1' : 'Berry 2'}))};
  const updated = supplies(labelled, 16, 6, 2, 0);
  assert.equal(updated.total, 2);
  assert.match(updated.rows[1].estimate, /Combined .*1 skein$/);
  assert.equal(updated.rows[2].estimate, 'Included with B');
  const text = listText(updated, '4 × 1');
  assert.match(text, /Berry 2 \(B \+ C\)/);
  assert.equal(text.match(/skeins to buy/g).length,2);
  assert.equal(text.match(/RGB/g).length,3);
  assert.ok(text.includes(updated.cut));
});

test('focus mode leaves the full chart intact for subsequent export and print', () => {
  const shown = [];
  const ctx = {fillRect(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},fillText(t){if(/[A-Z]/.test(t))shown.push(t);}};
  const canvas = {getContext:() => ctx};
  drawPhotoChart(canvas, photo, {only:'B'});
  assert.ok(shown.length > 0 && shown.every(s => s === 'B'));
  shown.length = 0;
  drawPhotoChart(canvas, photo);
  assert.deepEqual(shown, Array.from(photo.indices, i => photo.palette[i].symbol));
});
