import { ValidationResult } from "../../../Domain/types/ValidationResult";

const MAX_PROFILE_IMAGE_SIZE_BYTES = 3 * 1024 * 1024;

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

export const validateRegister = (
  username: string,
  name: string,
  email: string,
  password: string,
  profilePicture?: string | null,
): ValidationResult => {
  const normalizedUsername = username.trim();
  const normalizedName = name.trim();
  const normalizedEmail = email.trim();
  const normalizedProfilePicture =
    typeof profilePicture === "string" ? profilePicture.trim() : "";

  if (
    !normalizedUsername ||
    normalizedUsername.length < 3 ||
    normalizedUsername.length > 30 ||
    !/^[a-zA-Z0-9.-]+$/.test(normalizedUsername)
  ) {
    return {
      valid: false,
      message: "Gamer tag je zauzet ili nije validan",
    };
  }

  if (!normalizedName || normalizedName.length < 2 || normalizedName.length > 40) {
    return {
      valid: false,
      message: "Ime mora imati izmedju 2 i 40 karaktera",
    };
  }

  if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return {
      valid: false,
      message: "Email je vec zauzet ili nije validan",
    };
  }

  if (
    !password ||
    password.length < 8 ||
    !/[A-Z]/.test(password) ||
    !/[0-9]/.test(password)
  ) {
    return {
      valid: false,
      message: "Lozinka ne ispunjava uslove",
    };
  }

  if (normalizedProfilePicture.length > 0) {
    const isBase64Image = /^data:image\/(png|jpg|jpeg|webp);base64,/i.test(
      normalizedProfilePicture,
    );

    if (!isBase64Image) {
      return {
        valid: false,
        message: "Profilna slika mora biti validna base64 slika",
      };
    }

    const imageSizeInBytes = getBase64ImageSizeInBytes(normalizedProfilePicture);

    if (imageSizeInBytes <= 0) {
      return {
        valid: false,
        message: "Profilna slika mora biti validna base64 slika",
      };
    }

    if (imageSizeInBytes > MAX_PROFILE_IMAGE_SIZE_BYTES) {
      return {
        valid: false,
        message: "Profilna slika je prevelika. Maksimalna velicina je 3MB",
      };
    }
  }

  return { valid: true };
};