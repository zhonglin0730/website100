import type { FramePlan } from './frame.ts';
import { inspectImageHeader, MAX_FILE_BYTES } from './image-header.ts';

export async function openLocalImage(file: File) {
  if (file.size > MAX_FILE_BYTES) throw new Error('Choose a PNG or JPEG no larger than 20 MB.');
  if (file.size === 0) throw new Error('This file is empty. Please choose another image.');
  const header = inspectImageHeader(await file.arrayBuffer());
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    throw new Error('Your browser could not read this image. It may be damaged or use an unsupported encoding. Try exporting it again.');
  }
  try {
    // A rotated JPEG can swap width and height. Use the browser-oriented result.
    const width = bitmap.width;
    const height = bitmap.height;
    const scale = Math.min(1, 900 / Math.max(width, height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Image preview is unavailable in this browser. Please try a current browser.');
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const preview = await new Promise<Blob>((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Could not create the preview. Please try another image.')), 'image/png'));
    return { file, width, height, type: header.type, name: file.name, previewUrl: URL.createObjectURL(preview) };
  } finally {
    bitmap.close();
  }
}

function encode(canvas: HTMLCanvasElement, type: string) {
  return new Promise<Blob>((resolve, reject) => canvas.toBlob(
    blob => blob ? resolve(blob) : reject(new Error('Could not encode this copy. Try a smaller image.')), type, .96));
}

export async function createExampleFile(): Promise<File> {
  const art = new Image();
  art.src = '/hillside.svg';
  await art.decode();
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 2560;
  canvas.getContext('2d')!.drawImage(art, 0, 0);
  return new File([await encode(canvas, 'image/png')], 'example-artwork-2048x2560.png', { type: 'image/png' });
}

// Decode the original again only on export. The displayed preview is at most 900 px.
export async function exportFrame(file: File, plan: FramePlan) {
  if (!plan.canExport) throw new Error('This bordered copy exceeds the export limit.');
  const canvas = document.createElement('canvas');
  canvas.width = plan.output.width;
  canvas.height = plan.output.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('This browser could not allocate the print copy.');
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  try {
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const {width, height} = plan.kept;
    ctx.drawImage(bitmap, plan.x, plan.y, width, height,
      Math.floor((canvas.width-width)/2), Math.floor((canvas.height-height)/2), width, height);
  } finally {
    bitmap.close();
  }
  try {
    return await encode(canvas, 'image/jpeg');
  } finally {
    canvas.width = canvas.height = 0;
  }
}
