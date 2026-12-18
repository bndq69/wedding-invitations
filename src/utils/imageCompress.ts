/**
 * Compress an uploaded image File or remote/data URL into a lightweight JPEG Data URL / Blob
 * client-side before uploading to Cloudflare R2 (keeps Workers Free CPU < 10ms).
 */
export async function compressImageFile(
  file: File,
  maxWidth = 1280,
  quality = 0.78
): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });

  return compressDataUrl(dataUrl, maxWidth, quality);
}

export async function dataUrlToBlob(dataUrl: string): Promise<Blob> {
  const res = await fetch(dataUrl);
  return res.blob();
}

export async function compressImageToBlob(
  file: File,
  maxWidth = 1280,
  quality = 0.78
): Promise<Blob> {
  const dataUrl = await compressImageFile(file, maxWidth, quality);
  return dataUrlToBlob(dataUrl);
}

export async function compressDataUrl(
  src: string,
  maxWidth = 1280,
  quality = 0.78,
  timeoutMs = 5000
): Promise<string> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    const timer = setTimeout(() => {
      reject(new Error('Image load timed out'));
    }, timeoutMs);
    image.onload = () => {
      clearTimeout(timer);
      resolve(image);
    };
    image.onerror = () => {
      clearTimeout(timer);
      reject(new Error('Failed to load image for compression'));
    };
    image.src = src;
  });

  const scale = img.width > maxWidth ? maxWidth / img.width : 1;
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return src;

  ctx.drawImage(img, 0, 0, width, height);
  let output = canvas.toDataURL('image/jpeg', quality);
  if (output.length > 450000) {
    output = canvas.toDataURL('image/jpeg', 0.58);
  }
  return output;
}
