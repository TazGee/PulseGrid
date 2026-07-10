import { ValidationResult } from "../../../Domain/types/ValidationResult";

const MAX_IMAGE_SIZE_BYTES = 3 * 1024 * 1024;

const getBase64ImageSizeInBytes = (base64Image: string): number => {
  const parts = base64Image.split(",");

  if (parts.length !== 2) {
    return 0;
  }

  try {
    return Buffer.from(parts[1], "base64").length;
  } catch {
    return 0;
  }
};

export const validateOptionalBase64Image = (
  image: string | null | undefined,
  fieldName: string,
): ValidationResult => {
  if (image === undefined || image === null || image.trim().length === 0) {
    return { valid: true };
  }

  const normalizedImage = image.trim();
  const isBase64Image = /^data:image\/(png|jpg|jpeg|webp);base64,/i.test(
    normalizedImage,
  );

  if (!isBase64Image) {
    return {
      valid: false,
      message: `${fieldName} mora biti validna PNG, JPG, JPEG ili WEBP slika`,
    };
  }

  const imageSizeInBytes = getBase64ImageSizeInBytes(normalizedImage);

  if (imageSizeInBytes <= 0) {
    return {
      valid: false,
      message: `${fieldName} mora biti validna base64 slika`,
    };
  }

  if (imageSizeInBytes > MAX_IMAGE_SIZE_BYTES) {
    return {
      valid: false,
      message: `${fieldName} je prevelika. Maksimalna velicina je 3MB`,
    };
  }

  return { valid: true };
};
