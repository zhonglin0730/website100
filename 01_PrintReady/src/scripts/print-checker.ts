import { createExampleFile, openLocalImage } from '../lib/browser-image';
import { describePpi, fromInches, printAtWidth, readPrintWidth, REFERENCE_PPI, sizeAtPpi, toInches, type Unit } from '../lib/print';

const root = document.querySelector<HTMLElement>('[data-print-checker]')!;
const element = <T extends HTMLElement = HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
const fileInput = element<HTMLInputElement>('[data-file-input]');
const widthInput = element<HTMLInputElement>('[data-width]');
const fileError = element('[data-file-error]');
const status = element('[data-status]');
const preview = element<HTMLImageElement>('[data-preview-image]');
const format = (value: number) => value.toLocaleString('en-US', { maximumFractionDigits: 2 });
let image: Awaited<ReturnType<typeof openLocalImage>> | undefined;
let unit: Unit = 'in';
let requestId = 0;

function renderCalculation() {
  if (!image) return;
  const width = readPrintWidth(widthInput.value);
  element('[data-width-error]').hidden = width !== null;
  widthInput.setAttribute('aria-invalid', String(width === null));
  element('[data-calculation]').hidden = width === null;
  element('[data-unit-label]').textContent = unit === 'in' ? 'inches' : 'cm';
  element('[data-table-unit]').textContent = `(${unit})`;
  const rows = REFERENCE_PPI.map(ppi => {
    const size = sizeAtPpi(image!, ppi, unit);
    const row = document.createElement('tr');
    const label = document.createElement('th');
    label.scope = 'row';
    label.textContent = `${ppi} PPI`;
    const value = document.createElement('td');
    value.textContent = `${format(size.width)} × ${format(size.height)}`;
    row.append(label, value);
    return row;
  });
  element('[data-reference-rows]').replaceChildren(...rows);
  if (width === null) return;
  const result = printAtWidth(image, width, unit);
  const description = describePpi(result.ppi);
  element('[data-ppi]').textContent = format(result.ppi);
  element('[data-ppi-label]').textContent = description.label;
  element('[data-ppi-description]').textContent = description.detail;
  element('[data-ppi-panel]').dataset.level = description.level;
  element('[data-print-dimensions]').textContent = `${format(result.width)} × ${format(result.height)} ${unit}`;
}

function releaseImage() {
  if (image) URL.revokeObjectURL(image.previewUrl);
  image = undefined;
  preview.hidden = true;
  preview.removeAttribute('src');
}

function showEmpty() {
  releaseImage();
  element('[data-preview]').hidden = true;
  element('[data-file-meta]').hidden = true;
  element('[data-results]').hidden = true;
  element('[data-result-jump]').hidden = true;
  element('[data-upload-empty]').hidden = false;
  element('[data-empty-results]').hidden = false;
  element('[data-choose-label]').textContent = 'Choose an image';
}

async function loadImage(filePromise: Promise<File> | File, example = false) {
  const id = ++requestId;
  showEmpty();
  fileError.hidden = true;
  status.textContent = 'Reading your image locally…';
  root.setAttribute('aria-busy', 'true');
  try {
    const file = await filePromise;
    if (id !== requestId) return;
    const opened = await openLocalImage(file);
    if (id !== requestId) {
      URL.revokeObjectURL(opened.previewUrl);
      return;
    }
    image = opened;
    preview.src = opened.previewUrl;
    preview.hidden = false;
    preview.alt = example ? 'Synthetic example: a terracotta sun above a green hillside' : 'Preview of your selected image';
    element('[data-file-name]').textContent = opened.name;
    element('[data-file-dimensions]').textContent = `${opened.width.toLocaleString('en-US')} × ${opened.height.toLocaleString('en-US')} px · ${opened.type}${example ? ' · Synthetic example' : ''}`;
    element('[data-preview]').hidden = false;
    element('[data-file-meta]').hidden = false;
    element('[data-results]').hidden = false;
    element('[data-result-jump]').hidden = false;
    element('[data-upload-empty]').hidden = true;
    element('[data-empty-results]').hidden = true;
    element('[data-choose-label]').textContent = 'Change image';
    renderCalculation();
    status.textContent = `Ready. ${opened.width} by ${opened.height} pixels. Print sizes are available.`;
  } catch (error) {
    if (id !== requestId) return;
    fileError.textContent = error instanceof Error ? error.message : 'Could not read this image. Please try another file.';
    fileError.hidden = false;
    status.textContent = '';
  } finally {
    if (id === requestId) root.setAttribute('aria-busy', 'false');
  }
}

function receiveFiles(files: FileList | null) {
  if (!files?.length) return;
  if (files.length !== 1) {
    ++requestId;
    showEmpty();
    root.setAttribute('aria-busy', 'false');
    status.textContent = '';
    fileError.textContent = 'Choose one image at a time for this checker.';
    fileError.hidden = false;
    return;
  }
  void loadImage(files[0]);
}

element('[data-choose]').addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', () => { receiveFiles(fileInput.files); fileInput.value = ''; });
element('[data-example]').addEventListener('click', () => void loadImage(createExampleFile(), true));
element('[data-reset]').addEventListener('click', () => {
  ++requestId;
  showEmpty();
  root.setAttribute('aria-busy', 'false');
  fileError.hidden = true;
  status.textContent = 'Image removed.';
  fileInput.value = '';
  element('[data-choose]').focus();
});
widthInput.addEventListener('input', renderCalculation);
root.querySelectorAll<HTMLInputElement>('input[name="unit"]').forEach(input => input.addEventListener('change', () => {
  const width = readPrintWidth(widthInput.value);
  const nextUnit = input.value as Unit;
  if (width !== null) widthInput.value = String(Number(fromInches(toInches(width, unit), nextUnit).toFixed(8)));
  unit = nextUnit;
  renderCalculation();
}));
const dropZone = element('[data-drop-zone]');
for (const eventName of ['dragenter', 'dragover']) dropZone.addEventListener(eventName, event => {
  event.preventDefault();
  dropZone.classList.add('drag-over');
});
dropZone.addEventListener('dragleave', event => {
  if (!dropZone.contains((event as DragEvent).relatedTarget as Node | null)) dropZone.classList.remove('drag-over');
});
dropZone.addEventListener('drop', event => {
  event.preventDefault();
  dropZone.classList.remove('drag-over');
  receiveFiles((event as DragEvent).dataTransfer?.files ?? null);
});
// Prevent a file dropped outside the target from navigating away from the tool.
window.addEventListener('dragover', event => event.preventDefault());
window.addEventListener('drop', event => event.preventDefault());
window.addEventListener('pagehide', () => { ++requestId; showEmpty(); });
