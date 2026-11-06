import type { Dimensions } from './print.ts';

export const MAX_FILE_BYTES = 20 * 1024 * 1024;
export const MAX_PIXELS = 40_000_000;
export const MAX_EDGE = 16000;
export type ImageHeader = Dimensions & { type: 'PNG' | 'JPEG' };

function validateDimensions(header: ImageHeader): ImageHeader {
  if (!header.width || !header.height) throw new Error('This image has invalid dimensions. Please export it again.');
  if (header.width > MAX_EDGE || header.height > MAX_EDGE || header.width * header.height > MAX_PIXELS) {
    throw new Error('This image is too large to open here. Use an image up to 40 megapixels and 16,000 pixels per side.');
  }
  return header;
}

// Inspect encoded dimensions before the browser allocates a decoded bitmap.
// MIME labels and extensions are not trusted as evidence of the file format.
export function inspectImageHeader(buffer: ArrayBuffer): ImageHeader {
  if (buffer.byteLength > MAX_FILE_BYTES) throw new Error('Choose a PNG or JPEG no larger than 20 MB.');
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);
  const pngSignature = [137, 80, 78, 71, 13, 10, 26, 10];
  if (pngSignature.every((value, index) => bytes[index] === value)) {
    if (bytes.length < 33 || view.getUint32(8) !== 13 || view.getUint32(12) !== 0x49484452) {
      throw new Error('The PNG header is incomplete or damaged. Please export the image again.');
    }
    return validateDimensions({ width: view.getUint32(16), height: view.getUint32(20), type: 'PNG' });
  }
  if (bytes[0] === 0xff && bytes[1] === 0xd8) {
    const frameMarkers = new Set([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf]);
    let offset = 2;
    while (offset + 3 < bytes.length) {
      if (bytes[offset] !== 0xff) break;
      while (bytes[offset] === 0xff) offset++;
      const marker = bytes[offset++];
      if (marker === 0xda || marker === 0xd9) break;
      if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue;
      if (offset + 2 > bytes.length) break;
      const length = view.getUint16(offset);
      if (length < 2 || offset + length > bytes.length) break;
      if (frameMarkers.has(marker)) {
        if (length < 8) break;
        return validateDimensions({ height: view.getUint16(offset + 3), width: view.getUint16(offset + 5), type: 'JPEG' });
      }
      offset += length;
    }
    throw new Error('The JPEG header is incomplete or damaged. Please export the image again.');
  }
  throw new Error('This file is not a supported PNG or JPEG. Export it as PNG or JPEG and try again.');
}
