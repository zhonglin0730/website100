// Read dimensions before asking the browser to decode a large photo.
export function photoHeader(buffer) {
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);
  if (bytes.length >= 24 && [137, 80, 78, 71, 13, 10, 26, 10].every((value, index) => bytes[index] === value)) {
    if (view.getUint32(12) !== 0x49484452) throw Error('The PNG header is damaged.');
    return {width: view.getUint32(16), height: view.getUint32(20)};
  }
  if (bytes[0] !== 255 || bytes[1] !== 216) throw Error('Choose a PNG or JPEG image.');
  let width, height, orientation = 1;
  let offset = 2;
  while (offset + 4 <= bytes.length) {
    if (bytes[offset++] !== 255) break;
    while (bytes[offset] === 255) offset++;
    const marker = bytes[offset++];
    if (marker === 0xda || marker === 0xd9) break;
    if (offset + 2 > bytes.length) break;
    const length = view.getUint16(offset);
    if (length < 2 || offset + length > bytes.length) break;
    if ([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf].includes(marker) && length >= 8) {
      height = view.getUint16(offset + 3);
      width = view.getUint16(offset + 5);
    }
    if (marker === 0xe1 && length >= 16 && view.getUint32(offset + 2) === 0x45786966 && view.getUint16(offset + 6) === 0) {
      const tiff = offset + 8;
      const little = view.getUint16(tiff) === 0x4949;
      if ((little || view.getUint16(tiff) === 0x4d4d) && view.getUint16(tiff + 2, little) === 42) {
        const directory = tiff + view.getUint32(tiff + 4, little);
        if (directory >= tiff && directory + 2 <= offset + length) {
          const entries = view.getUint16(directory, little);
          for (let index = 0; index < entries; index++) {
            const entry = directory + 2 + index * 12;
            if (entry + 12 > offset + length) break;
            if (view.getUint16(entry, little) === 0x112 && view.getUint16(entry + 2, little) === 3 && view.getUint32(entry + 4, little) === 1) {
              orientation = view.getUint16(entry + 8, little);
            }
          }
        }
      }
    }
    offset += length;
  }
  if (!width || !height) throw Error('The JPEG dimensions could not be read. Try exporting a fresh PNG or JPEG.');
  return orientation >= 5 && orientation <= 8 ? {width: height, height: width} : {width, height};
}
