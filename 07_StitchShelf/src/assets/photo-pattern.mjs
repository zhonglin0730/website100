// Median-cut quantization of an already downsampled RGBA grid. No browser APIs.
export const photoSymbols = [...'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'];

export function gridDimensions(imageWidth, imageHeight, width) {
  if (![imageWidth, imageHeight].every(value => Number.isFinite(value) && value > 0)) {
    throw Error('The image has invalid dimensions.');
  }
  if (!Number.isInteger(width) || width < 20 || width > 200) {
    throw Error('Choose a grid width from 20 to 200 whole stitches.');
  }
  const height = Math.max(1, Math.round(width * imageHeight / imageWidth));
  if (height > 400 || width * height > 40000) {
    throw Error('This grid is too tall or large. Reduce its width or crop the photo first. The limit is 400 rows and 40,000 stitches.');
  }
  return {width, height};
}

function boxInfo(colors) {
  const ranges = [0, 1, 2].map(channel => {
    const values = colors.map(color => color.rgb[channel]);
    return Math.max(...values) - Math.min(...values);
  });
  const channel = ranges.indexOf(Math.max(...ranges));
  const weight = colors.reduce((sum, color) => sum + color.count, 0);
  return {colors, channel, weight, score: ranges[channel] * weight};
}

export function rgbToLab(rgb) {
  const [red, green, blue] = rgb.map(value => {
    const channel = value / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  // sRGB to CIE Lab using the D65 reference white.
  const xyz = [
    (0.4124564 * red + 0.3575761 * green + 0.1804375 * blue) / 0.95047,
    0.2126729 * red + 0.7151522 * green + 0.0721750 * blue,
    (0.0193339 * red + 0.1191920 * green + 0.9503041 * blue) / 1.08883,
  ];
  const delta = 6 / 29;
  const [x, y, z] = xyz.map(value => value > delta ** 3 ? Math.cbrt(value) : value / (3 * delta ** 2) + 4 / 29);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}

export function quantizePhoto(rgba, width, height, colorCount) {
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1 || width * height > 40000 || rgba.length !== width * height * 4) {
    throw Error('The pixel grid is invalid or exceeds 40,000 stitches.');
  }
  if (!Number.isInteger(colorCount) || colorCount < 2 || colorCount > 30) {
    throw Error('Choose from 2 to 30 whole colours.');
  }
  const histogram = new Map();
  const pixels = [];
  for (let offset = 0; offset < rgba.length; offset += 4) {
    const alpha = rgba[offset + 3] / 255;
    const rgb = [0, 1, 2].map(channel => Math.round(rgba[offset + channel] * alpha + 255 * (1 - alpha)));
    const key = rgb[0] * 65536 + rgb[1] * 256 + rgb[2];
    pixels.push(key);
    if (histogram.has(key)) histogram.get(key).count++;
    else histogram.set(key, {rgb, key, count: 1});
  }
  const boxes = [boxInfo([...histogram.values()].sort((a, b) => a.key - b.key))];
  while (boxes.length < colorCount) {
    let selected = -1;
    for (let index = 0; index < boxes.length; index++) {
      if (boxes[index].colors.length > 1 && (selected < 0 || boxes[index].score > boxes[selected].score)) selected = index;
    }
    if (selected < 0) break;
    const box = boxes[selected];
    const sorted = [...box.colors].sort((a, b) => a.rgb[box.channel] - b.rgb[box.channel] || a.key - b.key);
    let weight = 0;
    let split = 0;
    do { weight += sorted[split++].count; } while (weight < box.weight / 2 && split < sorted.length - 1);
    boxes.splice(selected, 1, boxInfo(sorted.slice(0, split)), boxInfo(sorted.slice(split)));
  }
  const candidates = boxes.map(box => [0, 1, 2].map(channel => Math.round(box.colors.reduce((sum, color) => sum + color.rgb[channel] * color.count, 0) / box.weight)));
  candidates.sort((a, b) => (a[0] * 299 + a[1] * 587 + a[2] * 114) - (b[0] * 299 + b[1] * 587 + b[2] * 114));
  const palette = candidates.map(rgb => ({rgb, hex: '#' + rgb.map(value => value.toString(16).padStart(2, '0')).join('').toUpperCase(), count: 0}));
  const nearest = new Map();
  for (const color of histogram.values()) {
    let best = 0;
    let distance = Infinity;
    palette.forEach((candidate, index) => {
      const current = candidate.rgb.reduce((sum, value, channel) => sum + (value - color.rgb[channel]) ** 2, 0);
      if (current < distance) { distance = current; best = index; }
    });
    nearest.set(color.key, best);
    palette[best].count += color.count;
  }
  // Process most-used colours first and merge CIE76 distances below 3.
  // Compare against kept colours to avoid collapsing a gradient through chains.
  const kept = [];
  const mergedInto = new Map();
  const byCount = palette.filter(color => color.count > 0).sort((a, b) => b.count - a.count);
  for (const color of byCount) {
    const lab = rgbToLab(color.rgb);
    let best = color;
    let distance = 3 ** 2;
    for (const candidate of kept) {
      const current = lab.reduce((sum, value, channel) => sum + (value - candidate.lab[channel]) ** 2, 0);
      if (current < distance) { distance = current; best = candidate.color; }
    }
    mergedInto.set(color, best);
    if (best === color) kept.push({color, lab});
  }
  const used = palette.filter(color => mergedInto.get(color) === color);
  used.forEach((color, index) => { color.count = 0; color.symbol = photoSymbols[index]; });
  const indices = Uint8Array.from(pixels, key => {
    const index = used.indexOf(mergedInto.get(palette[nearest.get(key)]));
    used[index].count++;
    return index;
  });
  return {width, height, palette: used, indices};
}
