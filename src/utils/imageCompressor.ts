export interface CompressedImageBlobResult {
  blob: Blob;
  previewUrl: string;
  sizeKB: number;
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('ไม่สามารถอ่านไฟล์รูปภาพได้'));
    };
    img.src = objectUrl;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('ไม่สามารถแปลงรูปภาพเป็นไฟล์ได้'));
        }
      },
      'image/jpeg',
      quality,
    );
  });
}

/**
 * ลดขนาดและบีบอัดรูปภาพให้เป็นไฟล์ JPEG (Blob) ขนาดไม่เกิน maxSizeKB (ค่าเริ่มต้น 800 KB)
 * สำหรับอัปโหลดขึ้น Supabase Storage
 */
export async function compressImageToBlob(
  file: File,
  maxSizeKB = 800,
): Promise<CompressedImageBlobResult> {
  if (!file.type.startsWith('image/')) {
    throw new Error('กรุณาเลือกไฟล์รูปภาพเท่านั้น');
  }

  const maxBytes = maxSizeKB * 1024;
  const img = await loadImage(file);

  let width = img.naturalWidth;
  let height = img.naturalHeight;

  const maxInitialDimension = 1600;
  if (width > maxInitialDimension || height > maxInitialDimension) {
    const ratio = Math.min(maxInitialDimension / width, maxInitialDimension / height);
    width = Math.round(width * ratio);
    height = Math.round(height * ratio);
  }

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('เบราว์เซอร์ไม่รองรับ Canvas สำหรับลดขนาดรูปภาพ');
  }

  let quality = 0.9;
  let resultBlob: Blob | null = null;

  for (let attempt = 0; attempt < 15; attempt++) {
    canvas.width = Math.max(1, Math.round(width));
    canvas.height = Math.max(1, Math.round(height));

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    const blob = await canvasToBlob(canvas, quality);
    resultBlob = blob;

    if (blob.size <= maxBytes) {
      return {
        blob,
        previewUrl: canvas.toDataURL('image/jpeg', quality),
        sizeKB: Math.round((blob.size / 1024) * 10) / 10,
      };
    }

    if (quality > 0.45) {
      quality = Math.round((quality - 0.1) * 10) / 10;
    } else {
      width = Math.round(width * 0.8);
      height = Math.round(height * 0.8);
      quality = 0.75;
    }
  }

  if (!resultBlob || resultBlob.size > maxBytes) {
    throw new Error(`ไม่สามารถลดขนาดรูปภาพให้ต่ำกว่า ${maxSizeKB} KB ได้ กรุณาเลือกรูปที่มีขนาดเล็กลง`);
  }

  return {
    blob: resultBlob,
    previewUrl: canvas.toDataURL('image/jpeg', quality),
    sizeKB: Math.round((resultBlob.size / 1024) * 10) / 10,
  };
}
