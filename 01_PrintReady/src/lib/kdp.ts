export type Binding = 'paperback' | 'hardcover';
export type Paper = 'white' | 'cream' | 'premium' | 'standard';

// Amazon KDP help, checked 2026-11-11. Factors are inches per page.
// Page limits below are the general fallback from the listed 5 x 8 in trim.
export const KDP_PAPERS = {
  white: { label: 'Black & white · white paper', factor: 0.002252, min: 24, max: 828 },
  cream: { label: 'Black & white · cream paper', factor: 0.0025, min: 24, max: 776 },
  premium: { label: 'Premium color · white paper', factor: 0.002347, min: 24, max: 828 },
  standard: { label: 'Standard color · white paper', factor: 0.002252, min: 72, max: 600 },
} as const;

export const KDP_TRIMS = [
  { width: 5, height: 8, hardcover: false },
  { width: 5.25, height: 8, hardcover: false },
  { width: 5.5, height: 8.5, hardcover: true },
  { width: 6, height: 9, hardcover: true },
  { width: 6.14, height: 9.21, hardcover: true },
  { width: 7, height: 10, hardcover: true },
  { width: 8, height: 10, hardcover: false },
  { width: 8.25, height: 11, hardcover: true },
  { width: 8.5, height: 11, hardcover: false },
  { width: 8.27, height: 10.12, hardcover: false },
  { width: 8.27, height: 11.69, hardcover: false },
] as const;

// Exact paperback trims with page ranges in the current Print Options table.
const LISTED_PAPERBACK_TRIMS = [
  [5, 8], [4.06, 7.17], [4.13, 6.81], [4.41, 6.85], [5, 7.4], [5.04, 7.17],
  [5.83, 8.27], [5.98, 8.58], [5.98, 8.94], [7.17, 10.12], [7.17, 8.11],
  [8.27, 10.12], [8.27, 11.69],
] as const;

export const KDP_BLEED_IN = 0.125;
export const KDP_DPI = 300;

export interface KdpInput {
  binding: Binding;
  paper: Paper;
  pages: number;
  trimWidth: number;
  trimHeight: number;
}

export interface PaperbackCover {
  spineIn: number;
  spineMm: number;
  widthIn: number;
  heightIn: number;
  widthMm: number;
  heightMm: number;
  pixelWidth: number;
  pixelHeight: number;
  frontAreaIn2: number;
  frontAreaMm2: number;
}

export interface KdpResult {
  errors: string[];
  pageRange: { min: number; max: number } | null;
  pageRangeListed: boolean;
  pageCountValid: boolean;
  spineTextAllowed: boolean | null;
  paperback: PaperbackCover | null;
}

export function calculateKdpCover(input: KdpInput): KdpResult {
  const { binding, paper, pages, trimWidth, trimHeight } = input;
  const result: KdpResult = {
    errors: [], pageRange: null, pageRangeListed: false, pageCountValid: false,
    spineTextAllowed: null, paperback: null,
  };
  if (binding !== 'paperback' && binding !== 'hardcover') {
    result.errors.push('Choose paperback or hardcover.');
    return result;
  }
  if (!Object.hasOwn(KDP_PAPERS, paper)) {
    result.errors.push('Choose one of the supported ink and paper options.');
    return result;
  }

  const stock = KDP_PAPERS[paper];
  if (paper === 'standard' && (binding === 'hardcover' || (trimWidth === 8.27 && trimHeight === 11.69))) {
    result.errors.push(binding === 'hardcover'
      ? 'Standard color is not allowed for hardcover. Choose black & white or premium color.'
      : 'Standard color is not available for 8.27 × 11.69 in paperback. Choose another trim or ink option.');
    return result;
  }
  const tallTrim = trimWidth === 8.27 && (trimHeight === 10.12 || trimHeight === 11.69);
  let max = stock.max as number;
  if (tallTrim && paper !== 'standard') max = paper === 'cream' ? 730 : 780;
  result.pageRange = binding === 'hardcover' ? { min: 75, max: 550 } : { min: stock.min, max };
  result.pageRangeListed = binding === 'hardcover'
    || LISTED_PAPERBACK_TRIMS.some(([width, height]) => width === trimWidth && height === trimHeight);
  const { min, max: maximum } = result.pageRange;

  if (!Number.isSafeInteger(pages) || pages < 1) {
    result.errors.push('Enter a positive whole page count.');
  } else if (pages < min) {
    result.errors.push(`Below minimum pages. This selection needs at least ${min} pages.`);
  } else if (pages > maximum) {
    result.errors.push(`Above maximum pages. This selection allows at most ${maximum} pages.`);
  } else {
    result.pageCountValid = true;
  }

  if (binding === 'hardcover') {
    if (!KDP_TRIMS.some(trim => trim.hardcover && trim.width === trimWidth && trim.height === trimHeight)) {
      result.errors.push('Choose a supported hardcover trim size. Custom trims are available for paperback.');
    }
    return result;
  }

  if (!Number.isFinite(trimWidth) || !Number.isFinite(trimHeight)
    || trimWidth < 4 || trimWidth > 8.5 || trimHeight < 6 || trimHeight > 11.69) {
    result.errors.push('Custom trim out of range. Width must be 4–8.5 in and height 6–11.69 in.');
  }
  if (Number.isSafeInteger(pages) && pages > 0) result.spineTextAllowed = pages >= 79;
  if (result.errors.length) return result;

  const spineIn = pages * stock.factor;
  const widthIn = KDP_BLEED_IN + trimWidth + spineIn + trimWidth + KDP_BLEED_IN;
  const heightIn = KDP_BLEED_IN + trimHeight + KDP_BLEED_IN;
  const widthPixels = widthIn * KDP_DPI;
  const heightPixels = heightIn * KDP_DPI;
  // Avoid adding a pixel when binary arithmetic lands just above an integer.
  const tolerance = Number.EPSILON * 4;
  result.paperback = {
    spineIn, spineMm: spineIn * 25.4,
    widthIn, heightIn, widthMm: widthIn * 25.4, heightMm: heightIn * 25.4,
    pixelWidth: Math.ceil(widthPixels - widthPixels * tolerance),
    pixelHeight: Math.ceil(heightPixels - heightPixels * tolerance),
    frontAreaIn2: trimWidth * trimHeight,
    frontAreaMm2: trimWidth * trimHeight * 25.4 * 25.4,
  };
  return result;
}
