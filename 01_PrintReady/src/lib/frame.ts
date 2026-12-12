import { MAX_EDGE, MAX_PIXELS } from './image-header.ts';
import { printWithCoverCrop, toInches, type Unit, type Dimensions } from './print.ts';

export const FRAMES = [[4,6], [5,7], [8,10], [8,8], [11,14], [16,20]] as const;
export type Treatment = 'fill' | 'fit';

// Position describes the fraction of unused pixels discarded at the start of the crop.
export function planFrame(image: Dimensions, paper: Dimensions, unit: Unit, treatment: Treatment, position = 50) {
  const { usedPixels, ppi } = printWithCoverCrop(image, paper, unit);
  const fill = treatment === 'fill';
  const kept = fill ? usedPixels : image;
  if (!kept.width || !kept.height) return null;
  const dx = image.width - kept.width;
  const dy = image.height - kept.height;
  const x = Math.round(dx * position / 100);
  const y = Math.round(dy * position / 100);
  const scale = Math.min(paper.width / image.width, paper.height / image.height);
  const density = fill ? ppi : 1 / toInches(scale, unit);
  const marginX = fill ? 0 : Math.max(0, (paper.width - scale * image.width) / 2);
  const marginY = fill ? 0 : Math.max(0, (paper.height - scale * image.height) / 2);
  // Pad to the paper ratio without resampling the photograph.
  const output = fill ? kept : {
    width: Math.max(image.width, Math.round(paper.width / scale)),
    height: Math.max(image.height, Math.round(paper.height / scale)),
  };
  return {
    treatment, x, y, dx, dy, kept, output, paper, marginX, marginY,
    ppi: density, loss: 100 * (1 - (kept.width * kept.height) / (image.width * image.height)),
    canExport: output.width <= MAX_EDGE && output.height <= MAX_EDGE && output.width * output.height <= MAX_PIXELS,
  };
}
export type FramePlan = NonNullable<ReturnType<typeof planFrame>>;

// Among frames that meet the reference, minimize crop, then maximize area.
export function recommendFrame(plans: (FramePlan | null)[]) {
  return plans.filter((plan): plan is FramePlan => !!plan && plan.ppi >= 300)
    .sort((a,b) => a.loss - b.loss || b.paper.width*b.paper.height - a.paper.width*a.paper.height)[0];
}
