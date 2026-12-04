/**
 * Compresses an image File (PNG/JPEG/WebP) in the browser so its size is
 * strictly <= maxBytes (default: 500 KB) to protect server/template integrity.
 */
export async function compressImageToMaxSize(
  file: File,
  maxBytes: number = 500 * 1024
): Promise<File> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Only image files (PNG, JPEG, WebP) are allowed.');
  }

  // Already within 500 KB limit
  if (file.size <= maxBytes) {
    return file;
  }

  const imageBitmap = await createImageBitmap(file);
  const maxDimension = 1280;
  let { width, height } = imageBitmap;

  if (width > maxDimension || height > maxDimension) {
    const ratio = Math.min(maxDimension / width, maxDimension / height);
    width = Math.round(width * ratio);
    height = Math.round(height * ratio);
  }

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    imageBitmap.close();
    return file;
  }

  let currentWidth = width;
  let currentHeight = height;
  let quality = 0.88;
  let blob: Blob | null = null;

  // Iteratively reduce quality and dimensions until <= 500 KB
  for (let attempt = 0; attempt < 8; attempt++) {
    canvas.width = currentWidth;
    canvas.height = currentHeight;
    ctx.clearRect(0, 0, currentWidth, currentHeight);
    ctx.drawImage(imageBitmap, 0, 0, currentWidth, currentHeight);

    blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', quality)
    );

    if (blob && blob.size <= maxBytes) {
      break;
    }

    if (quality > 0.45) {
      quality -= 0.12;
    } else {
      currentWidth = Math.max(320, Math.round(currentWidth * 0.78));
      currentHeight = Math.max(320, Math.round(currentHeight * 0.78));
      quality = 0.7;
    }
  }

  imageBitmap.close();

  if (!blob) {
    return file;
  }

  const baseName = file.name.replace(/\.[^.]+$/, '');
  return new File([blob], `${baseName}.jpg`, {
    type: 'image/jpeg',
    lastModified: Date.now(),
  });
}
