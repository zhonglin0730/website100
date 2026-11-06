import test from 'node:test';
import assert from 'node:assert/strict';
import { describePpi, fromInches, printAtWidth, readPrintWidth, sizeAtPpi, toInches } from '../src/lib/print.ts';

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
