import { createExampleFile, exportFrame, openLocalImage } from '../lib/browser-image';
import { describePpi, fromInches, printAtWidth, readPrintWidth, REFERENCE_PPI, sizeAtPpi, toInches, type Dimensions, type Unit } from '../lib/print';
import { FRAMES, planFrame, recommendFrame, type FramePlan, type Treatment } from '../lib/frame';

const root = document.querySelector<HTMLElement>('[data-print-checker]')!;
const element = <T extends HTMLElement = HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
const buttons = (attr: string) => [...root.querySelectorAll<HTMLButtonElement>(attr)];
const fileInput = element<HTMLInputElement>('[data-file-input]');
const width = element<HTMLInputElement>('[data-width]');
const height = element<HTMLInputElement>('[data-height]');
const widthSlider = element<HTMLInputElement>('[data-width-slider]');
const position = element<HTMLInputElement>('#crop-position');
const fileError = element('[data-file-error]');
const status = element('[data-status]');
const preview = element<HTMLImageElement>('[data-preview-image]');
const mask = element('[data-crop-box]');
const stage = element('[data-stage]');
const save = element<HTMLButtonElement>('[data-save]');
const saveError = element('[data-save-error]');
const format = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: n > 0 && n < .01 ? 8 : 2 });
// Display two decimals, without rounding a borderline result into a higher band.
function densityText(ppi: number) {
  for (const limit of [150,300]) {
    if (ppi < limit && ppi >= limit - .005) return '<' + limit;
  }
  return format(ppi);
}
const pair = (d: Dimensions) => format(d.width) + ' × ' + format(d.height);
const loss = (p: FramePlan) => p.loss === 0 ? 'None' : p.loss < .1 ? '<0.1%' : p.loss.toFixed(1) + '%';
let image: Awaited<ReturnType<typeof openLocalImage>> | undefined;
let unit: Unit = 'in';
let frame = true;
let treatment: Treatment = 'fill';
let requestId = 0;
let current: FramePlan | undefined;
let exporting = false;
let freeWidth = '12';
let frameWidth = '4';

function preset(i: number) {
  const [a,b] = FRAMES[i];
  const landscape = image!.width > image!.height;
  return {
    width: +fromInches(landscape ? b : a, unit).toFixed(2),
    height: +fromInches(landscape ? a : b, unit).toFixed(2),
  };
}

function selectSize(i: number) {
  if (!frame) freeWidth = width.value;
  frame = true;
  const paper = preset(i);
  width.value = String(paper.width);
  height.value = String(paper.height);
  position.value = '50';
  treatment = 'fill';
  render();
}

function pressed(btn: HTMLButtonElement, active: boolean) {
  btn.setAttribute('aria-pressed', String(active));
}

function buildComparison() {
  if (!image) return;
  element('[data-table-unit]').textContent = element('[data-frame-unit]').textContent = '(' + unit + ')';
  const refs = element<HTMLTableSectionElement>('[data-reference-rows]');
  refs.replaceChildren();
  for (const ppi of REFERENCE_PPI) {
    const row = refs.insertRow();
    const label = document.createElement('th');
    label.scope = 'row';
    label.textContent = ppi + ' PPI';
    row.append(label);
    row.insertCell().textContent = pair(sizeAtPpi(image, ppi, unit));
  }
  const rows = element<HTMLTableSectionElement>('[data-frame-rows]');
  rows.replaceChildren();
  const plans = FRAMES.map((_,i) => planFrame(image!, preset(i), unit, 'fill'));
  const pick = recommendFrame(plans);
  element('[data-recommendation]').textContent = pick ?
    pair(pick.paper) + ' ' + unit + ' has the least crop at 300+ PPI. Ties favor the larger print.' :
    'No frame here reaches 300 PPI when filled. Try a smaller size or compare the full image.';
  buttons('[data-frame]').forEach((btn,i) => {
    const paper = preset(i);
    const result = plans[i];
    btn.textContent = pair(paper);
    const row = rows.insertRow();
    const link = document.createElement('button');
    link.textContent = pair(paper);
    if (result && pick === result) row.className = 'best-frame';
    link.className = 'text-button';
    link.addEventListener('click', () => {
      selectSize(i);
      element('#photo-proof').focus();
      root.scrollIntoView();
    });
    row.insertCell().append(link);
    row.insertCell().textContent = result ? densityText(result.ppi) : '—';
    row.insertCell().textContent = result ? loss(result) : 'Too narrow';
  });
}

function renderProof(plan?: FramePlan) {
  const size = plan?.output ?? image!;
  const box = plan?.treatment === 'fit' ? size : image!;
  stage.style.aspectRatio = box.width + '/' + box.height;
  stage.style.width = 'min(100%, calc(var(--proof-height) * ' + box.width/box.height + '))';
  preview.style.width = 100 * image!.width / box.width + '%';
  preview.style.height = 100 * image!.height / box.height + '%';
  const crop = plan && (plan.dx || plan.dy);
  element('[data-position]').hidden = mask.hidden = !crop;
  let caption = 'Full image';
  if (plan && crop) {
    mask.style.left = plan.x / box.width * 100 + '%';
    mask.style.top = plan.y / box.height * 100 + '%';
    mask.style.width = plan.kept.width / box.width * 100 + '%';
    mask.style.height = plan.kept.height / box.height * 100 + '%';
    element('[data-axis]').textContent = plan.dx ? 'Left → right' : 'Top → bottom';
    caption = 'Shaded edges will be cropped';
  } else if (plan?.treatment === 'fit') caption = 'Full image on white paper';
  element('[data-caption]').textContent = caption;
}

function impact(plan: FramePlan) {
  if (plan.dx || plan.dy) {
    const sides = plan.dx ? plan.x + ' px left, ' + (plan.dx-plan.x) + ' px right' :
      plan.y + ' px top, ' + (plan.dy-plan.y) + ' px bottom';
    return loss(plan) + ' cropped · ' + sides + '.';
  }
  const margin = Math.max(plan.marginX,plan.marginY);
  if (margin > 1e-8) return 'Full image · ' + (margin < .01 ? '<0.01' : format(margin)) + ' ' + unit +
    ' white border on ' + (plan.marginX > plan.marginY ? 'each side.' : 'top and bottom.');
  return 'Full image · no crop or added border.';
}

function render() {
  if (!image) return;
  current = undefined;
  saveError.hidden = true;
  const w = readPrintWidth(width.value);
  const h = readPrintWidth(height.value);
  width.setAttribute('aria-invalid', String(!w));
  height.setAttribute('aria-invalid', String(frame && !h));
  for (const name of ['frames','height-label','swap','treatment']) element('[data-'+name+']').hidden = !frame;
  for (const name of ['widths','width-controls']) element('[data-'+name+']').hidden = frame;
  buttons('[data-mode]').forEach(b=>pressed(b,frame === (b.dataset.mode === 'frame')));
  buttons('[data-fit]').forEach(b=>pressed(b,treatment === b.dataset.fit));
  buttons('[data-frame]').forEach((b,i)=>pressed(b, w===preset(i).width && h===preset(i).height));
  element('[data-unit-label]').textContent = unit;
  buttons('[data-preset-in]').forEach(b=>{
    b.textContent = format(fromInches(Number(b.dataset.presetIn),unit)) + ' ' + unit;
    pressed(b, !!w && Math.abs(toInches(w,unit) - Number(b.dataset.presetIn)) < 1e-6);
  });
  widthSlider.value = String(toInches(w || 2,unit));
  widthSlider.setAttribute('aria-valuetext', format(fromInches(Number(widthSlider.value),unit)) + ' ' + unit);
  const plan = frame && w && h ? planFrame(image,{width:w,height:h},unit,treatment,Number(position.value)) : null;
  const bad = !w || (frame && !plan);
  const error = element('[data-width-error]');
  error.hidden = !bad;
  element('[data-calculation]').hidden = !!bad;
  renderProof(plan ?? undefined);
  if (bad || !w) {
    error.textContent = !w || (frame && !h) ? 'Enter a value from 0.01 to 10,000 for each dimension.' : 'This crop leaves less than one pixel. Choose a different size or fit with borders.';
    return;
  }
  current = plan ?? undefined;
  const result = plan ?? printAtWidth(image,w,unit);
  const description = describePpi(result.ppi);
  element('[data-ppi]').textContent = densityText(result.ppi);
  element('[data-ppi-label]').textContent = description.label;
  element('[data-ppi-description]').textContent = description.detail;
  element('[data-ppi-panel]').dataset.level = description.level;
  element('[data-print-dimensions]').textContent = pair('paper' in result ? result.paper : result) + ' ' + unit;
  element('[data-ppi-marker]').style.left = Math.min(99.5, result.ppi/3.6) + '%';
  element('[data-impact]').textContent = plan ? impact(plan) : 'Full image · original proportions.';
  element('[data-return]').textContent = plan?.loss ? 'Review crop ↑' : 'Review image ↑';
  save.hidden = !plan?.canExport;
  save.disabled = exporting;
  element('[data-save-note]').textContent = !plan ? 'Use the original file at this width.' : !plan.canExport ?
    'Bordered copy exceeds 40 MP or 16,000 px per side. Try a closer frame shape.' :
    pair(plan.output) + ' px JPEG · transparency becomes white. Select the paper size at checkout.';
}

save.addEventListener('click', async () => {
  if (!image || !current || exporting) return;
  const plan = current;
  exporting = save.disabled = true;
  saveError.hidden = true;
  save.textContent = 'Preparing…';
  try {
    const blob = await exportFrame(image.file,plan);
    if (current !== plan) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = 'print-' + plan.treatment + '-' + plan.output.width + 'x' + plan.output.height + '.jpg';
    link.href = url;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url),30000);
  } catch {
    if (current !== plan) return;
    saveError.textContent = 'Could not save this copy. Try a smaller image or another browser.';
    saveError.hidden = false;
  } finally {
    exporting = save.disabled = false;
    save.textContent = 'Save print copy';
  }
});
element('[data-proof]').addEventListener('click',()=>window.print());

function showEmpty() {
  if (image) URL.revokeObjectURL(image.previewUrl);
  image = current = undefined;
  preview.hidden = true;
  preview.removeAttribute('src');
  for (const key of ['preview','file-meta','results','result-jump','compare']) element('[data-'+key+']').hidden = true;
  element('[data-upload-empty]').hidden = element('[data-empty-results]').hidden = false;
  element('[data-choose-label]').textContent = 'Choose an image';
  element('[data-file-name]').textContent = element('[data-file-dimensions]').textContent = '';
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
    preview.alt = example ? 'Synthetic example of a terracotta sun over green hills' : 'Preview of your selected image';
    element('[data-file-name]').textContent = opened.name;
    element('[data-file-dimensions]').textContent = pair(opened) + ' px · ' + opened.type + (example ? ' · Example' : '');
    for (const key of ['preview','file-meta','results','result-jump','compare']) element('[data-'+key+']').hidden = false;
    element('[data-upload-empty]').hidden = element('[data-empty-results]').hidden = true;
    element('[data-choose-label]').textContent = 'Change image';
    freeWidth = String(fromInches(12,unit));
    frame = true;
    buildComparison();
    selectSize(0);
    status.textContent = 'Ready. ' + pair(opened) + ' pixels. Print sizes are available.';
    if (example) element('#photo-proof').focus({preventScroll:true});
    root.scrollIntoView();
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
buttons('[data-example], [data-mobile-example]').forEach(btn => btn.addEventListener('click', () => void loadImage(createExampleFile(), true)));
element('[data-reset]').addEventListener('click', () => {
  ++requestId;
  showEmpty();
  root.setAttribute('aria-busy', 'false');
  fileError.hidden = true;
  status.textContent = 'Image removed.';
  fileInput.value = '';
  element('[data-choose]').focus();
});
for (const input of [width,height,position]) input.addEventListener('input',render);
buttons('[data-mode]').forEach(b=>b.addEventListener('click',()=>{
  if (frame === (b.dataset.mode==='frame')) return;
  if (frame) { frameWidth=width.value; width.value=freeWidth; }
  else { freeWidth=width.value; width.value=frameWidth; }
  frame=!frame;
  render();
}));
buttons('[data-frame]').forEach((b,i)=>b.addEventListener('click',()=>selectSize(i)));
buttons('[data-fit]').forEach(b=>b.addEventListener('click',()=>{treatment=b.dataset.fit as Treatment;render();}));
element('[data-center]').addEventListener('click',()=>{position.value='50'; render();});
element('[data-swap]').addEventListener('click',()=>{[width.value,height.value]=[height.value,width.value];position.value='50';render();});
widthSlider.addEventListener('input', () => {
  width.value = String(+fromInches(Number(widthSlider.value),unit).toFixed(2));
  render();
});
buttons('[data-preset-in]').forEach(btn => btn.addEventListener('click', () => {
  width.value = String(+fromInches(Number(btn.dataset.presetIn),unit).toFixed(2));
  render();
}));
root.querySelectorAll<HTMLInputElement>('input[name="unit"]').forEach(input => input.addEventListener('change', () => {
  const nextUnit = input.value as Unit;
  const convert = (raw: string) => raw ? String(+fromInches(toInches(Number(raw),unit), nextUnit).toPrecision(15)) : '';
  width.value = convert(width.value);
  height.value = convert(height.value);
  freeWidth = convert(freeWidth);
  frameWidth = convert(frameWidth);
  unit = nextUnit;
  buildComparison();
  render();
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
window.addEventListener('dragover', event => event.preventDefault());
window.addEventListener('drop', event => event.preventDefault());
window.addEventListener('pagehide', () => { ++requestId; showEmpty(); });
if (location.hash === '#example') void loadImage(createExampleFile(),true);
