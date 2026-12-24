const LONG_EDGE = 2048;
const QUALITY = 0.85;

/**
 * Scales a size so its longer side fits a limit. It never enlarges.
 * @param width The original width.
 * @param height The original height.
 * @param limit The longest side allowed.
 * @returns The new size in whole pixels.
 */
export function fitWithin(width: number, height: number, limit = LONG_EDGE): { width: number; height: number } {
  const scale = Math.min(1, limit / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

/**
 * Resizes a photo on the device to 2048 px on its long edge as a JPEG at quality 0.85.
 * Redrawing it also drops the camera's metadata, such as the location.
 * @param file The photo the user chose.
 * @returns The resized photo.
 */
export async function resizePhoto(file: Blob): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const { width, height } = fitWithin(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("This browser cannot draw the photo");
  context.fillStyle = "#fff";
  context.fillRect(0, 0, width, height);
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("The photo could not be resized"))), "image/jpeg", QUALITY);
  });
}
