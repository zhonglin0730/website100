import test from 'node:test';
import assert from 'node:assert/strict';
import { describePpi, fromInches, printAtWidth, printWithCoverCrop, readPrintWidth, sizeAtPpi, toInches } from '../src/lib/print.ts';

const close = (actual: number, expected: number) => assert.ok(Math.abs(actual - expected) < 0.00001, `${actual} != ${expected}`);
const pixels = { width: 2048, height: 2560 };
test('2048 pixels at 300 PPI gives 17.34 cm before rounding', () => close(sizeAtPpi(pixels, 300, 'cm').width, 17.339733333));
test('12 inch width gives 170.67 effective PPI and 15 inch height', () => {
  const result = printAtWidth(pixels, 12, 'in'); close(result.ppi, 170.6666667); assert.equal(result.height, 15);
});
test('30 cm width gives 173.40 PPI and preserves the aspect ratio', () => {
  const result = printAtWidth(pixels, 30, 'cm'); close(result.ppi, 173.3973333); assert.equal(result.height, 37.5);
});
test('unit conversion preserves the physical print size', () => {
  const inches = 12; const cm = fromInches(inches, 'cm'); close(toInches(cm, 'cm'), inches);
  close(printAtWidth(pixels, cm, 'cm').ppi, printAtWidth(pixels, inches, 'in').ppi);
});
test('150 PPI reference doubles both 300 PPI dimensions', () => {
  const small = sizeAtPpi(pixels, 300, 'in'); const large = sizeAtPpi(pixels, 150, 'in');
  assert.equal(large.width, small.width * 2); assert.equal(large.height, small.height * 2);
});
test('invalid input never produces Infinity, NaN, or a stale result', () => {
  for (const input of ['', ' ', '0', '-5', 'NaN', 'Infinity', 'abc', '1e999', '10001', '.001']) assert.equal(readPrintWidth(input), null);
});
test('fractional and bounded physical sizes are accepted', () => {
  assert.equal(readPrintWidth('0.01'), .01); assert.equal(readPrintWidth('12.5'), 12.5); assert.equal(readPrintWidth('10000'), 10000);
});
test('PPI reference boundaries are explicit and do not certify print quality', () => {
  assert.equal(describePpi(300).level, 'high'); assert.equal(describePpi(299.9).level, 'medium');
  assert.equal(describePpi(150).level, 'medium'); assert.equal(describePpi(149.9).level, 'low');
  assert.match(describePpi(300).detail, /printer/);
});
test('portrait and landscape dimensions remain distinct', () => {
  assert.equal(printAtWidth({ width: 3000, height: 2000 }, 12, 'in').height, 8);
  assert.equal(printAtWidth({ width: 2000, height: 3000 }, 12, 'in').height, 18);
});

test('cover-crop keeps matching ratios and calculates both print edges', () => {
  const result = printWithCoverCrop({ width: 1200, height: 1800 }, { width: 4, height: 6 }, 'in');
  assert.deepEqual(result.usedPixels, { width: 1200, height: 1800 });
  assert.equal(result.cropped, false);
  close(result.ppi, 300);
  close(result.usedPixels.height / 6, result.ppi);
});

test('Instagram portrait example crops width for 4 by 6 and height for 8 by 10', () => {
  const pixels = { width: 1080, height: 1440 };
  const small = printWithCoverCrop(pixels, { width: 4, height: 6 }, 'in');
  assert.deepEqual(small.usedPixels, { width: 960, height: 1440 });
  assert.equal(small.cropped, true);
  close(small.ppi, 240);
  const large = printWithCoverCrop(pixels, { width: 8, height: 10 }, 'in');
  assert.deepEqual(large.usedPixels, { width: 1080, height: 1350 });
  assert.equal(large.cropped, true);
  close(large.ppi, 135);
});

test('cover-crop is symmetric when both image and print are rotated', () => {
  const result = printWithCoverCrop({ width: 1440, height: 1080 }, { width: 6, height: 4 }, 'in');
  assert.deepEqual(result.usedPixels, { width: 1440, height: 960 });
  close(result.ppi, 240);
});

test('cover-crop rounds retained centimetre crop dimensions down and uses both edges for PPI', () => {
  const result = printWithCoverCrop({ width: 1001, height: 1500 }, { width: 12.7, height: 17.78 }, 'cm');
  assert.deepEqual(result.usedPixels, { width: 1001, height: 1401 });
  assert.equal(result.cropped, true);
  close(result.ppi, 1401 / 7);
  close(result.usedPixels.height / toInches(17.78, 'cm'), result.ppi);
  assert.ok(result.ppi <= result.usedPixels.width / toInches(12.7, 'cm'));
  const rotated = printWithCoverCrop({ width: 1500, height: 1001 }, { width: 17.78, height: 12.7 }, 'cm');
  assert.deepEqual(rotated.usedPixels, { width: 1401, height: 1001 });
  close(rotated.ppi, result.ppi);
});

test('matching print ratios retain every pixel after conversion to centimetres', () => {
  const pixels = { width: 1001, height: 1500 };
  const inches = { width: 1001 / 300, height: 5 };
  const cm = { width: fromInches(inches.width, 'cm'), height: fromInches(inches.height, 'cm') };
  const result = printWithCoverCrop(pixels, cm, 'cm');
  assert.deepEqual(result.usedPixels, pixels);
  assert.equal(result.cropped, false);
  close(result.ppi, 300);
  close(result.ppi, printWithCoverCrop(pixels, inches, 'in').ppi);
});

test('an extreme aspect-ratio crop retains no whole pixels on its short edge', () => {
  const result = printWithCoverCrop({ width: 1, height: 1000000 }, { width: 10000, height: 0.01 }, 'in');
  assert.deepEqual(result.usedPixels, { width: 1, height: 0 });
  assert.equal(result.cropped, true);
  assert.equal(result.ppi, 0);
});

test('official 4 by 6 minimum example is 90 PPI with no crop', () => {
  const result = printWithCoverCrop({ width: 540, height: 360 }, { width: 6, height: 4 }, 'in');
  assert.equal(result.cropped, false);
  close(result.ppi, 90);
});
