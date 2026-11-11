import {gridDimensions, quantizePhoto} from './photo-pattern.mjs';
import {photoHeader} from './photo-image.mjs';
import {drawPhotoChart, photoPng} from './photo-chart.mjs';
import {fabricSize} from './logic.mjs';
import {initChartViewer} from './chart-viewer.mjs';

const form = document.querySelector('#photo-form');
const fileInput = form.querySelector('#photo-file');
const fileName = form.querySelector('#photo-file-name');
const widthInput = form.querySelector('#photo-width');
const colorsInput = form.querySelector('#photo-colors');
const countInput = form.querySelector('#photo-count');
const generate = form.querySelector('[type="submit"]');
const status = document.querySelector('#photo-status');
const error = document.querySelector('#photo-error');
const result = document.querySelector('#photo-result');
const chart = document.querySelector('#photo-chart');
const size = document.querySelector('#photo-size');
const key = document.querySelector('#photo-key');
const download = document.querySelector('#photo-download');
const print = document.querySelector('#photo-print');
const printPages = document.querySelector('#photo-print-pages');
let image;
let pattern;
let selection = 0;

initChartViewer(document, window);
fileInput.disabled = false;

function clearResult() {
  pattern = undefined;
  result.hidden = true;
  download.disabled = true;
  print.disabled = true;
  key.replaceChildren();
  printPages.replaceChildren();
  chart.width = 1;
  chart.height = 1;
  error.hidden = true;
}

function showError(message) {
  error.textContent = message;
  error.hidden = false;
}

function sizeLabel() {
  const count = Number(countInput.value);
  const dimensions = fabricSize(pattern.width, pattern.height, count, 0);
  return `${pattern.width} × ${pattern.height} stitches · ${count}-count · ${(dimensions.width / 2.54).toFixed(1)} × ${(dimensions.height / 2.54).toFixed(1)} in / ${dimensions.width.toFixed(1)} × ${dimensions.height.toFixed(1)} cm`;
}

fileInput.addEventListener('change', async () => {
  const version = ++selection;
  image = undefined;
  clearResult();
  generate.disabled = true;
  const file = fileInput.files[0];
  fileName.textContent = file ? file.name : 'No photo chosen';
  if (!file) { status.textContent = 'Choose a PNG or JPEG photo to begin. Your image stays in this browser.'; return; }
  status.textContent = 'Preparing a smaller working image in your browser…';
  try {
    if (file.size > 40 * 1024 * 1024) throw Error('Choose a file smaller than 40 MB, or export a smaller copy first.');
    const dimensions = photoHeader(await file.arrayBuffer());
    if (!dimensions.width || !dimensions.height) throw Error('This image has invalid dimensions.');
    if (typeof createImageBitmap !== 'function') throw Error('This browser cannot resize photos safely. Try a current browser with Canvas and ImageBitmap support.');
    const scale = Math.min(1, 1200 / Math.max(dimensions.width, dimensions.height));
    const bitmap = await createImageBitmap(file, {resizeWidth: Math.max(1, Math.round(dimensions.width * scale)), resizeHeight: Math.max(1, Math.round(dimensions.height * scale)), resizeQuality: 'high'});
    if (version !== selection) { bitmap.close(); return; }
    image = document.createElement('canvas');
    image.width = bitmap.width;
    image.height = bitmap.height;
    const context = image.getContext('2d');
    if (!context) { bitmap.close(); throw Error('Canvas is unavailable in this browser.'); }
    context.fillStyle = '#fff';
    context.fillRect(0, 0, image.width, image.height);
    context.drawImage(bitmap, 0, 0);
    bitmap.close();
    generate.disabled = false;
    status.textContent = 'Photo ready. Choose your settings, then create the pattern. Transparent areas become white stitches.';
  } catch (failure) {
    if (version !== selection) return;
    image = undefined;
    status.textContent = 'Choose another PNG or JPEG to try again.';
    showError(failure.message || 'This image could not be opened. Try exporting a fresh PNG or JPEG.');
  }
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (!image) return;
  clearResult();
  if (!form.reportValidity()) return;
  const version = selection;
  generate.disabled = true;
  status.textContent = 'Creating the stitch grid and colour key…';
  // Give the loading message a frame before the bounded, local calculation.
  await new Promise(resolve => requestAnimationFrame(resolve));
  try {
    if (version !== selection || !image) return;
    const dimensions = gridDimensions(image.width, image.height, Number(widthInput.value));
    const sampled = document.createElement('canvas');
    sampled.width = dimensions.width;
    sampled.height = dimensions.height;
    const context = sampled.getContext('2d', {willReadFrequently: true});
    if (!context) throw Error('Canvas is unavailable in this browser.');
    context.drawImage(image, 0, 0, sampled.width, sampled.height);
    pattern = quantizePhoto(context.getImageData(0, 0, sampled.width, sampled.height).data, sampled.width, sampled.height, Number(colorsInput.value));
    drawPhotoChart(chart, pattern);
    size.textContent = sizeLabel();
    document.querySelector('#photo-summary').textContent = `${pattern.palette.length} colours · ${pattern.width * pattern.height} stitches · bold lines every 10 stitches`;
    chart.setAttribute('aria-label', `${pattern.width} by ${pattern.height} symbol chart. Open the readable chart for full-size squares. The colour key follows.`);
    for (const color of pattern.palette) {
      const row = document.createElement('li');
      const swatch = document.createElement('canvas');
      swatch.width = 24;
      swatch.height = 24;
      swatch.setAttribute('aria-hidden', 'true');
      const swatchContext = swatch.getContext('2d');
      swatchContext.fillStyle = color.hex;
      swatchContext.fillRect(0, 0, 24, 24);
      const symbol = document.createElement('strong');
      symbol.textContent = color.symbol;
      symbol.className = 'photo-symbol';
      const text = document.createElement('span');
      text.textContent = `${color.hex} · RGB ${color.rgb.join(', ')} · ${color.count} stitches`;
      row.append(symbol, swatch, text);
      key.append(row);
    }
    result.hidden = false;
    download.disabled = false;
    print.disabled = false;
    status.textContent = 'Pattern ready. Open the readable chart, save a PNG or print numbered chart tiles.';
  } catch (failure) {
    clearResult();
    showError(failure.message || 'The pattern could not be created. Try a smaller grid.');
    status.textContent = 'Adjust the settings and create the pattern again.';
  } finally {
    generate.disabled = !image;
  }
});

for (const input of [widthInput, colorsInput]) input.addEventListener('input', () => {
  clearResult();
  if (image) status.textContent = 'Settings changed. Create the pattern again to update the chart and key.';
});
countInput.addEventListener('change', () => { if (pattern) size.textContent = sizeLabel(); });

download.addEventListener('click', async () => {
  if (!pattern) return;
  download.disabled = true;
  error.hidden = true;
  let canvas;
  try {
    canvas = photoPng(pattern, sizeLabel(), document);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    if (!blob) throw Error('The PNG could not be created. Try a smaller grid.');
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'stitchshelf-photo-pattern.png';
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 30000);
    status.textContent = 'PNG prepared with the full symbol chart, size and colour key. Check your browser downloads.';
  } catch (failure) {
    showError(failure.message || 'The PNG could not be created. Try a smaller grid.');
  } finally {
    if (canvas) { canvas.width = 1; canvas.height = 1; }
    download.disabled = !pattern;
  }
});

function preparePrint() {
  printPages.replaceChildren();
  if (!pattern) return;
  for (let y = 0; y < pattern.height; y += 35) {
    for (let x = 0; x < pattern.width; x += 30) {
      const columns = Math.min(30, pattern.width - x);
      const rows = Math.min(35, pattern.height - y);
      const page = document.createElement('section');
      const heading = document.createElement('h2');
      heading.textContent = `Columns ${x + 1}–${x + columns} · rows ${y + 1}–${y + rows}`;
      const dimensions = document.createElement('p');
      dimensions.textContent = sizeLabel();
      const tile = document.createElement('canvas');
      drawPhotoChart(tile, pattern, {startX: x, startY: y, columns, rows});
      page.append(heading, dimensions, tile);
      printPages.append(page);
    }
  }
}
window.addEventListener('beforeprint', () => {
  try { preparePrint(); }
  catch {
    printPages.replaceChildren();
    showError('The print tiles could not be prepared. Try a smaller grid or download the PNG.');
  }
});
window.addEventListener('afterprint', () => printPages.replaceChildren());
print.addEventListener('click', () => {
  if (!pattern) return;
  try { window.print(); }
  catch { showError('Printing could not start. Download the PNG and print it from an image viewer.'); }
});
