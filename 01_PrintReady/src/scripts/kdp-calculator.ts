import { paperbackLayer } from '../lib/cover-layer';
import { calculateKdpCover, type Binding, type Paper } from '../lib/kdp';

const calculator = document.querySelector<HTMLElement>('.kdp-calculator')!;
const form = calculator.querySelector('form')!;
const binding = form.elements.namedItem('binding') as HTMLSelectElement;
const paper = form.elements.namedItem('paper') as HTMLSelectElement;
const trim = form.elements.namedItem('trim') as HTMLSelectElement;
const input = (name: string) => form.elements.namedItem(name) as HTMLInputElement;
const element = (selector: string) => calculator.querySelector<HTMLElement>(selector)!;
const fixed = (value: number, digits: number) => value.toFixed(digits);
const measurement = (inches: number, mm: number) => `${fixed(inches, 3)} in (${fixed(mm, 2)} mm)`;

function calculate() {
  const hardcover = binding.value === 'hardcover';
  for (const option of trim.options) option.disabled = hardcover && option.dataset.hardcover !== 'true';
  if (trim.selectedOptions[0].disabled) trim.value = '6,9';
  const custom = trim.value === 'custom';
  element('.kdp-custom').hidden = !custom;
  const [trimWidth, trimHeight] = custom
    ? [Number(input('width').value), Number(input('height').value)]
    : trim.value.split(',').map(Number);
  const result = calculateKdpCover({
    binding: binding.value as Binding, paper: paper.value as Paper,
    pages: Number(input('pages').value), trimWidth, trimHeight,
  });
  const rangeLabel = result.pageRangeListed ? 'Page range for this selection' : 'General page range';
  const rangeNote = result.pageRangeListed ? ''
    : " KDP's Print Options table doesn't list a range for this trim. The general range is shown — confirm in KDP.";
  element('#kdp-page-range').textContent = result.pageRange
    ? `${rangeLabel} · ${result.pageRange.min}–${result.pageRange.max}.${rangeNote}` : '';
  input('pages').setAttribute('aria-invalid', String(!result.pageCountValid));
  for (const field of ['width', 'height']) {
    const value = Number(input(field).value);
    const invalid = custom && (!Number.isFinite(value) || value < Number(input(field).min) || value > Number(input(field).max));
    input(field).setAttribute('aria-invalid', String(invalid));
  }
  paper.setAttribute('aria-invalid', String(result.pageRange === null));
  element('#kdp-error').hidden = result.errors.length === 0;
  element('#kdp-error').textContent = result.errors.join(' ');
  element('[data-page-status]').textContent = result.pageCountValid
    ? `Page count is within the ${result.pageRangeListed ? 'listed' : 'general'} range.` : '';
  element('[data-paperback-result]').hidden = result.paperback === null;
  element('[data-hardcover-result]').hidden = !hardcover;
  if (hardcover && Number(input('pages').value) === 75 && result.pageCountValid) {
    element('[data-page-status]').textContent = 'Print Options lists 75 pages, but the cover template calculator starts at 76. Confirm the final page count with KDP.';
  }
  const drawing = element('[data-cover-drawing]');
  const link = element('[data-guide-layer]') as HTMLAnchorElement;
  const cover = result.paperback;
  if (!cover) {
    drawing.replaceChildren();
    link.removeAttribute('href');
    return;
  }
  const svg = paperbackLayer(cover);
  drawing.replaceChildren(new DOMParser().parseFromString(svg,'image/svg+xml').documentElement);
  link.href = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);

  element('[data-spine-in]').textContent = fixed(cover.spineIn, 3);
  element('[data-spine-mm]').textContent = `(${fixed(cover.spineMm, 2)} mm)`;
  element('[data-cover-width]').textContent = measurement(cover.widthIn, cover.widthMm);
  element('[data-cover-height]').textContent = measurement(cover.heightIn, cover.heightMm);
  element('[data-cover-pixels]').textContent = `${cover.pixelWidth} × ${cover.pixelHeight} px`;
  element('[data-front-size]').textContent = `${fixed(trimWidth, 3)} × ${fixed(trimHeight, 3)} in (${fixed(trimWidth * 25.4, 2)} × ${fixed(trimHeight * 25.4, 2)} mm)`;
  element('[data-front-area]').textContent = `${fixed(cover.frontAreaIn2, 2)} in² (${fixed(cover.frontAreaMm2, 2)} mm²)`;
  element('[data-spine-status]').textContent = Number(input('pages').value) === 79
    ? 'At 79 pages the KDP guidance differs. Verify the official template before adding spine text. Cover Creator requires 80.'
    : result.spineTextAllowed
    ? 'Spine text is allowed at 80+ pages. Cover Creator requires 80. Keep 0.0625 in (1.6 mm) clear at each spine edge.'
    : 'Spine text is not allowed below 79 pages. Cover Creator requires at least 80 pages.';
}

form.addEventListener('submit', event => { event.preventDefault(); calculate(); element('#cover-results').focus(); element('#cover-results').scrollIntoView(); });
form.addEventListener('input', calculate);
form.addEventListener('change', calculate);
calculate();
