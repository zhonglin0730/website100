export type Unit = 'in' | 'cm';
export type Dimensions = { width: number; height: number };
export const REFERENCE_PPI = [300, 240, 150] as const;

export function toInches(value: number, unit: Unit): number {
  return unit === 'cm' ? value / 2.54 : value;
}

export function fromInches(value: number, unit: Unit): number {
  return unit === 'cm' ? value * 2.54 : value;
}

// These pure calculations receive validated dimensions from their input boundary.
export function sizeAtPpi(pixels: Dimensions, ppi: number, unit: Unit): Dimensions {
  return { width: fromInches(pixels.width / ppi, unit), height: fromInches(pixels.height / ppi, unit) };
}

export function printAtWidth(pixels: Dimensions, width: number, unit: Unit) {
  return { width, height: width * pixels.height / pixels.width, ppi: pixels.width / toInches(width, unit) };
}

// Retain whole pixels and use the lower density across the two print edges.
export function printWithCoverCrop(pixels: Dimensions, print: Dimensions, unit: Unit) {
  const ratio = print.width / print.height;
  const width = Math.min(pixels.width, pixels.height * ratio);
  const height = Math.min(pixels.height, pixels.width / ratio);
  // Compensate for floating-point error just below a whole-pixel boundary.
  const tolerance = Number.EPSILON * 4;
  const usedPixels = {
    width: Math.floor(width + width * tolerance),
    height: Math.floor(height + height * tolerance),
  };
  return {
    usedPixels,
    cropped: Math.abs(pixels.width / pixels.height - ratio) > 1e-10,
    ppi: Math.min(usedPixels.width / toInches(print.width, unit), usedPixels.height / toInches(print.height, unit)),
  };
}

export function readPrintWidth(raw: string): number | null {
  if (raw.trim() === '') return null;
  const value = Number(raw);
  return Number.isFinite(value) && value >= 0.01 && value <= 10000 ? value : null;
}

export function describePpi(ppi: number) {
  if (ppi >= 300) return { label: 'At least 300 PPI', detail: 'Meets this common pixel-density reference. Check the printer’s requirements and the original image quality.', level: 'high' };
  if (ppi >= 150) return { label: 'Between 150 and 300 PPI', detail: 'Less detail per inch than the 300 PPI reference. Suitability depends on the material, print process and viewing distance.', level: 'medium' };
  return { label: 'Below 150 PPI', detail: 'Pixels may be more visible at this size. Try a smaller print or an original image with more pixels.', level: 'low' };
}
