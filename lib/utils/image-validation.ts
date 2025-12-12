const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
const MIN_DIMENSION = 800;

const readFileAsDataURL = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("Failed to read file."));
    reader.readAsDataURL(file);
  });

const getImageDimensions = (src: string): Promise<{ width: number; height: number }> =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.width, height: img.height });
    img.onerror = () => reject(new Error("Unable to load image."));
    img.src = src;
  });

export interface ImageValidationResult {
  valid: boolean;
  error?: string;
}

export async function validateProductImage(file: File): Promise<ImageValidationResult> {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: "Invalid file format. Allowed formats: JPG, JPEG, PNG, or WebP.",
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: "File size must be under 5MB.",
    };
  }

  try {
    const dataUrl = await readFileAsDataURL(file);
    const { width, height } = await getImageDimensions(dataUrl);
    if (width < MIN_DIMENSION || height < MIN_DIMENSION) {
      return {
        valid: false,
        error: "Image dimensions must be at least 800x800px.",
      };
    }
  } catch (error) {
    return {
      valid: false,
      error: error instanceof Error ? error.message : "Unable to validate image.",
    };
  }

  return { valid: true };
}
