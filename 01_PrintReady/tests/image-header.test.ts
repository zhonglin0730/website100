import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectImageHeader, MAX_FILE_BYTES } from '../src/lib/image-header.ts';

function png(width: number, height: number) {
  const bytes = new Uint8Array(33); bytes.set([137, 80, 78, 71, 13, 10, 26, 10]);
  const view = new DataView(bytes.buffer); view.setUint32(8, 13); view.setUint32(12, 0x49484452); view.setUint32(16, width); view.setUint32(20, height);
  return bytes.buffer;
}
function jpeg(marker = 0xc0) { return new Uint8Array([0xff,0xd8,0xff,0xe0,0,4,0,0,0xff,marker,0,11,8,0x0a,0,8,0,1,1,0x11,0,0xff,0xd9]).buffer; }
test('reads encoded PNG dimensions', () => assert.deepEqual(inspectImageHeader(png(2048, 2560)), { width: 2048, height: 2560, type: 'PNG' }));
test('reads JPEG dimensions past APP metadata', () => assert.deepEqual(inspectImageHeader(jpeg()), { width: 2048, height: 2560, type: 'JPEG' }));
test('accepts progressive JPEG frame markers', () => assert.equal(inspectImageHeader(jpeg(0xc2)).type, 'JPEG'));
test('rejects renamed SVG, GIF and WebP based on content', () => {
  for (const content of ['<svg xmlns="http://www.w3.org/2000/svg"></svg>', 'GIF89a', 'RIFFabcdefghWEBP']) assert.throws(() => inspectImageHeader(new TextEncoder().encode(content).buffer), /not a supported/);
});
test('rejects empty and truncated headers', () => {
  assert.throws(() => inspectImageHeader(new ArrayBuffer(0)));
  assert.throws(() => inspectImageHeader(png(20, 20).slice(0, 24)), /incomplete/);
  assert.throws(() => inspectImageHeader(jpeg().slice(0, 16)), /incomplete/);
});
test('rejects malformed JPEG segments instead of scanning indefinitely', () => {
  assert.throws(() => inspectImageHeader(new Uint8Array([0xff,0xd8,0xff,0xe0,0,0,0,0]).buffer), /damaged/);
});
test('rejects zero dimensions', () => assert.throws(() => inspectImageHeader(png(0, 2000)), /invalid dimensions/));
test('bounds decoded memory before image decoding', () => {
  assert.throws(() => inspectImageHeader(png(10000, 10000)), /too large/);
  assert.throws(() => inspectImageHeader(png(20000, 1)), /too large/);
  assert.equal(inspectImageHeader(png(8000, 5000)).width, 8000);
});
test('rejects files above the encoded size limit', () => assert.throws(() => inspectImageHeader(new ArrayBuffer(MAX_FILE_BYTES + 1)), /20 MB/));
