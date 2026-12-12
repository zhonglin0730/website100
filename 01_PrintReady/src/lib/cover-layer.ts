import { KDP_BLEED_IN as bleed, type PaperbackCover } from './kdp.ts';

// Coordinates use thousandths of an inch. Explicit inch dimensions also let a
// vector editor import this guide at trim size without relying on screen DPI.
export function paperbackLayer(cover: PaperbackCover) {
  const u = (inches: number) => +(inches * 1000).toFixed(6);
  const w = u(cover.widthIn);
  const h = u(cover.heightIn);
  const b = u(bleed);
  const spine = u(cover.spineIn);
  const panel = (w - 2*b - spine)/2;
  const edge = b + panel;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w/1000}in" height="${h/1000}in" viewBox="0 0 ${w} ${h}" role="img">
  <title>Paperback layout with back on left, spine in center and front on right</title>
  <desc>Trim and bleed only. Remove this planning layer before production.</desc>
  <path fill="#d69870" fill-rule="evenodd" d="M0 0h${w}v${h}H0ZM${b} ${b}h${w-2*b}v${h-2*b}H${b}Z"/>
  <rect x="${b}" y="${b}" width="${w-2*b}" height="${h-2*b}" stroke="#2d5546" stroke-width="30" stroke-dasharray="85 55" fill="none"/>
  <rect x="${edge}" y="${b}" width="${spine}" height="${h-2*b}" fill="#2d5546"/>
  <g fill="#2d5546" text-anchor="middle" font-family="Georgia,serif" font-size="730">
    <text x="${b+panel/2}" y="${h/2+210}">Back</text>
    <text x="${w-b-panel/2}" y="${h/2+210}">Front</text>
  </g>
</svg>`;
}
