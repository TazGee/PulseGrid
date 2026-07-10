export const MAX_IMAGE_SIZE_BYTES = 3 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"];

export type ImageReadResult = {
  success: boolean;
  image: string | null;
  message: string;
};

export const getImageSource = (
  image: string | null | undefined,
  fallback: string,
): string => {
  if (image && image.trim().length > 0) {
    return image;
  }

  return fallback;
};

export const readImageFileAsBase64 = (file: File): Promise<ImageReadResult> => {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return Promise.resolve({
      success: false,
      image: null,
      message: "Slika mora biti PNG, JPG, JPEG ili WEBP format.",
    });
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return Promise.resolve({
      success: false,
      image: null,
      message: "Slika ne sme biti veca od 3MB.",
    });
  }

  return new Promise<ImageReadResult>((resolve) => {
    const reader = new FileReader();

    reader.onload = () => {
      const result = reader.result;

      if (typeof result !== "string") {
        resolve({
          success: false,
          image: null,
          message: "Greska pri ucitavanju slike.",
        });
        return;
      }

      resolve({
        success: true,
        image: result,
        message: "",
      });
    };

    reader.onerror = () => {
      resolve({
        success: false,
        image: null,
        message: "Greska pri ucitavanju slike.",
      });
    };

    reader.readAsDataURL(file);
  });
};
