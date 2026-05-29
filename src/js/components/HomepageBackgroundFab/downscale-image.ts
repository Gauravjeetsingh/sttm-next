// Custom homepage backgrounds get downscaled + JPEG-re-encoded before
// hitting redux-persist so the payload stays under localStorage's
// ~5 MB cap. Display max is HD-ish — anything beyond 1920×1080 is
// wasted on a homepage background.

const MAX_DIMENSION = 1920;
const QUALITY = 0.8;

export async function downscaleImage(file: File): Promise<string> {
  const dataUrl = await readAsDataURL(file);
  const img = await loadImage(dataUrl);

  const { width, height } = scaledDimensions(img.width, img.height, MAX_DIMENSION);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas context unavailable');
  ctx.drawImage(img, 0, 0, width, height);
  return canvas.toDataURL('image/jpeg', QUALITY);
}

function readAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function scaledDimensions(srcW: number, srcH: number, max: number) {
  if (srcW <= max && srcH <= max) return { width: srcW, height: srcH };
  const ratio = srcW / srcH;
  if (srcW >= srcH) return { width: max, height: Math.round(max / ratio) };
  return { width: Math.round(max * ratio), height: max };
}
