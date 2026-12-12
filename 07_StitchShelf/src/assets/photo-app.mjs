import {gridDimensions, quantizePhoto} from './photo-pattern.mjs';
import {photoHeader} from './photo-image.mjs';
import {drawPhotoChart, photoPng} from './photo-chart.mjs';
import {fabricSize} from './logic.mjs';
import {initChartViewer} from './chart-viewer.mjs';

import {parseThreads, matchThreads, supplies, listText} from './floss.mjs';
import {download as saveFile} from './utils.mjs';

const byId = id => document.getElementById(id);
const sample = byId('photo-sample');
const harbour = byId('harbour');
const preview = byId('proof-chart');
const original = byId('proof-image');
const toggle = byId('photo-toggle');
const label = byId('proof-label');
const caption = byId('proof-caption');
const map = byId('thread-map');
const planControls = ['photo-margin', 'photo-strands', 'photo-extra'].map(byId);
const exportStatus = byId('export-status');
const find = byId('photo-find');
const findStatus = byId('find-status');
const allSymbols = 'Printing and downloads always include every symbol.';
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
let revision = 0;
const manual = new Map();

initChartViewer(document, window);
fileInput.disabled = false;

sample.disabled = false;

function showOriginal() {
  preview.hidden = toggle.hidden = true;
  preview.width = preview.height = 1;
  original.hidden = !image || image === harbour;
  if (original.hidden) original.width = original.height = 1;
  harbour.hidden = !original.hidden;
  label.textContent = image ? 'Original' : 'Sample · Harbour at dusk';
  caption.textContent = image ? 'Try a smaller grid for fewer stitches or a wider one to keep fine details.' : 'Try the harbour illustration or choose a picture of your own.';
}

function showPreview(display) {
  preview.hidden = !display;
  harbour.hidden = display || image !== harbour;
  original.hidden = display || image !== original;
  toggle.hidden = false;
  toggle.textContent = display ? 'Show original' : 'Show stitches';
  label.textContent = display ? 'Stitched preview' : 'Original';
}

toggle.addEventListener('click', () => showPreview(preview.hidden));

function drawPreview() {
  const {width, height, palette, indices} = pattern;
  const step = Math.min(20, Math.floor(1800 / Math.max(width, height)));
  preview.width = width * step;
  preview.height = height * step;
  const ctx = preview.getContext('2d');
  ctx.fillStyle = '#fff7ec';
  ctx.fillRect(0, 0, preview.width, preview.height);
  ctx.lineCap = 'round';
  ctx.lineWidth = step * .37;
  for (let index = 0; index < indices.length; index++) {
    const x = (index % width + .5) * step;
    const y = (Math.floor(index / width) + .5) * step;
    const d = step * .34;
    const hex = palette[indices[index]].hex;
    ctx.fillStyle = ctx.strokeStyle = hex;
    ctx.globalAlpha = .58;
    ctx.fillRect(x - step / 2, y - step / 2, step, step);
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.moveTo(x - d, y - d); ctx.lineTo(x + d, y + d);
    ctx.moveTo(x - d, y + d); ctx.lineTo(x + d, y - d);
    ctx.stroke();
  }
  caption.textContent = width + ' × ' + height + ' stitches · ' + palette.length + ' colours · simulated full crosses';
  showPreview(true);
}

function getPlan() {
  return supplies(pattern, Number(countInput.value), ...planControls.map(el => Number(el.value)));
}

function updatePlan() {
  exportStatus.textContent = '';
  if (!pattern) return;
  const plan = getPlan();
  size.textContent = sizeLabel();
  byId('photo-cut').textContent = plan.cut;
  byId('photo-total').textContent = plan.note + ' · ' + plan.total + ' skein' + (plan.total === 1 ? '' : 's') + ' total after grouping by code';
  plan.rows.forEach((row, i) => {
    key.children[i].querySelector('.quantity').textContent = row.estimate;
  });
}

function optionLabel(color) {
  return color.symbol + ' · ' + color.hex + (color.code ? ' · ' + color.code : '');
}

find.addEventListener('change', () => {
  if (!pattern) return;
  drawPhotoChart(chart, pattern, {only: find.value});
  const single = pattern.palette.find(c => c.symbol === find.value);
  const message = single ? 'Only ' + single.symbol + ' shown (' + single.count + ' stitches). ' : '';
  findStatus.textContent = message + allSymbols;
  chart.setAttribute('aria-label', message + 'Generated symbol chart');
  byId('chart-viewer-title').textContent = single ? 'Thread ' + single.symbol + ' only' : 'Photo symbol chart';
});

function createKey() {
  find.replaceChildren(new Option('All symbols', ''));
  findStatus.textContent = allSymbols;
  chart.setAttribute('aria-label', 'Generated symbol chart');
  byId('chart-viewer-title').textContent = 'Photo symbol chart';
  chart.parentElement.scrollTo(0, 0);
  for (const color of pattern.palette) {
    const row = document.createElement('li');
    const swatch = document.createElement('canvas');
    swatch.width = swatch.height = 40;
    swatch.setAttribute('aria-hidden', 'true');
    const ctx = swatch.getContext('2d');
    ctx.fillStyle = color.hex;
    ctx.fillRect(0, 0, 40, 40);
    const symbol = document.createElement('strong');
    symbol.textContent = color.symbol;
    const info = document.createElement('div');
    const qty = document.createElement('strong');
    qty.className = 'quantity';
    const rgb = document.createElement('small');
    rgb.textContent = 'RGB ' + color.rgb.join(', ');
    info.append(color.hex + ' · ' + color.count + ' stitches', rgb, qty);
    const code = document.createElement('input');
    code.type = 'text';
    code.maxLength = 24;
    code.autocomplete = 'off';
    code.placeholder = 'Thread code';
    code.setAttribute('aria-label', 'Your thread code for ' + color.symbol + ' ' + color.hex);
    if (manual.has(color.hex)) color.code = manual.get(color.hex);
    const choice = new Option(optionLabel(color), color.symbol);
    find.add(choice);
    code.value = color.code || '';
    const printed = document.createElement('span');
    printed.textContent = code.value;
    code.addEventListener('input', () => {
      color.code = printed.textContent = code.value.trim();
      manual.set(color.hex, color.code);
      choice.textContent = optionLabel(color);
      updatePlan();
    });
    row.append(symbol, swatch, info, code, printed);
    key.append(row);
  }
}

byId('photo-list').addEventListener('click', () => {
  if (pattern) saveFile('stitchshelf-supplies.txt', listText(getPlan(), sizeLabel()));
});

function clearResult() {
  revision++;
  showOriginal();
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
  error.scrollIntoView({block:'nearest'});
}

function sizeLabel() {
  const count = Number(countInput.value);
  const dimensions = fabricSize(pattern.width, pattern.height, count, 0);
  return `${pattern.width} × ${pattern.height} stitches · ${count}-count · ${(dimensions.width / 2.54).toFixed(1)} × ${(dimensions.height / 2.54).toFixed(1)} in / ${dimensions.width.toFixed(1)} × ${dimensions.height.toFixed(1)} cm`;
}

sample.addEventListener('click', async () => {
  const version = ++selection;
  image = undefined;
  manual.clear();
  clearResult();
  fileInput.value = '';
  fileName.textContent = 'Harbour at dusk · sample';
  generate.disabled = true;
  try {
    await harbour.decode();
    if (version !== selection) return;
    image = harbour;
    showOriginal();
    generate.disabled = false;
    form.requestSubmit();
  } catch {
    if (version === selection) showError('The sample could not load. Choose a PNG or JPEG instead.');
  }
});

fileInput.addEventListener('change', async () => {
  manual.clear();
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
    if (dimensions.width * dimensions.height > 64000000) throw Error('Choose a smaller copy, up to 64 megapixels.');
    if (typeof createImageBitmap !== 'function') throw Error('This browser cannot resize photos safely. Try a current browser with Canvas and ImageBitmap support.');
    const scale = Math.min(1, 1200 / Math.max(dimensions.width, dimensions.height));
    const bitmap = await createImageBitmap(file, {resizeWidth: Math.max(1, Math.round(dimensions.width * scale)), resizeHeight: Math.max(1, Math.round(dimensions.height * scale)), resizeQuality: 'high'});
    if (version !== selection) { bitmap.close(); return; }
    image = original;
    image.width = bitmap.width;
    image.height = bitmap.height;
    const context = image.getContext('2d');
    if (!context) { bitmap.close(); throw Error('Canvas is unavailable in this browser.'); }
    context.fillStyle = '#fff';
    context.fillRect(0, 0, image.width, image.height);
    context.drawImage(bitmap, 0, 0);
    bitmap.close();
    generate.disabled = false;
    showOriginal();
    status.textContent = 'Photo ready. Check your settings, then create the chart.';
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
  const version = revision;
  generate.disabled = true;
  status.textContent = 'Creating the stitch grid and colour key…';
  // Give the loading message a frame before the bounded, local calculation.
  await new Promise(resolve => requestAnimationFrame(resolve));
  try {
    if (version !== revision || !image) return;
    const threads = parseThreads(map.value);

    const dimensions = gridDimensions(image.naturalWidth || image.width, image.naturalHeight || image.height, Number(widthInput.value));
    const sampled = document.createElement('canvas');
    sampled.width = dimensions.width;
    sampled.height = dimensions.height;
    const context = sampled.getContext('2d', {willReadFrequently: true});
    if (!context) throw Error('Canvas is unavailable in this browser.');
    context.drawImage(image, 0, 0, sampled.width, sampled.height);
    pattern = matchThreads(quantizePhoto(context.getImageData(0, 0, sampled.width, sampled.height).data, sampled.width, sampled.height, Number(colorsInput.value)), threads);
    drawPhotoChart(chart, pattern);
    createKey();
    updatePlan();
    drawPreview();
    const colours = pattern.palette.length;
    byId('photo-summary').textContent = colours + (colours === 1 ? ' colour' : ' colours') + ' · ' + (pattern.width * pattern.height).toLocaleString('en') + ' stitches · bold lines every 10 stitches' + (threads.length ? ' · matched to your threads' : '');
    result.hidden = false;
    download.disabled = print.disabled = false;
    status.textContent = 'Pattern ready. Compare with the original or open the chart below.';
    byId('photo-result-heading').focus({preventScroll: true});
    document.querySelector('.proof').scrollIntoView({block:'start'});
  } catch (failure) {
    clearResult();
    if (map.value.trim()) byId('thread-drawer').open = true;
    showError(failure.message || 'The pattern could not be created. Try a smaller grid.');
    status.textContent = 'Adjust the settings and create the pattern again.';
  } finally {
    generate.disabled = !image;
  }
});

for (const input of [widthInput, colorsInput, map]) input.addEventListener('input', () => {
  if (input === map) manual.clear();
  clearResult();
  if (image) status.textContent = 'Settings changed. Create the pattern again to update the chart and key.';
});
for (const input of [countInput, ...planControls]) input.addEventListener('change', updatePlan);

download.addEventListener('click', async () => {
  if (!pattern) return;
  const active = pattern;
  download.disabled = true;
  error.hidden = true;
  let canvas;
  try {
    canvas = photoPng(pattern, sizeLabel(), document, getPlan());
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    if (pattern !== active) return;
    if (!blob) throw Error('The PNG could not be created. Try a smaller grid.');
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'stitchshelf-photo-pattern.png';
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 30000);
    exportStatus.textContent = 'PNG prepared with the full symbol chart, size and colour key. Check your browser downloads.';
  } catch (failure) {
    exportStatus.textContent = (failure.message || 'The PNG could not be created. Try a smaller grid.');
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
if (new URLSearchParams(location.search).get('sample') === 'harbour') sample.click();
