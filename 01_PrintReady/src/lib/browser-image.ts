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
    return { width, height, type: header.type, name: file.name, previewUrl: URL.createObjectURL(preview) };
  } finally {
    bitmap.close();
  }
}

export async function createExampleFile(): Promise<File> {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 2560;
  const context = canvas.getContext('2d')!;
  context.fillStyle = '#e9daca';
  context.fillRect(0, 0, 2048, 2560);
  context.fillStyle = '#bd6249';
  context.beginPath();
  context.arc(1024, 1030, 650, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = '#304c43';
  context.beginPath();
  context.moveTo(0, 1710);
  context.bezierCurveTo(800, 1100, 1100, 2300, 2048, 1570);
  context.lineTo(2048, 2560);
  context.lineTo(0, 2560);
  context.fill();
  context.fillStyle = '#f7f1e8';
  context.font = '72px Georgia';
  context.fillText('A LITTLE ROOM TO GROW', 140, 2350);
  const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(value => value ? resolve(value) : reject(new Error('Could not create the example image.')), 'image/png'));
  return new File([blob], 'example-artwork-2048x2560.png', { type: 'image/png' });
}
