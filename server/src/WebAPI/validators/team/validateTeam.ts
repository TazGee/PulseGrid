import { ValidationResult } from "../../../Domain/types/ValidationResult";
import { validateOptionalBase64Image } from "../common/validateOptionalBase64Image";

export const validateTeam = (
  name: string,
  tag: string,
  logo?: string | null,
): ValidationResult => {
  const normalizedName = name.trim();
  const normalizedTag = tag.trim();

  if (!normalizedName || normalizedName.length < 2 || normalizedName.length > 80) {
    return {
      valid: false,
      message: "Naziv tima je obavezan (2-80 karaktera)",
    };
  }

  if (!normalizedTag || normalizedTag.length < 2 || normalizedTag.length > 6) {
    return {
      valid: false,
      message: "Tag tima nije validan ili je zauzet",
    };
  }

  if (!/^[A-Z0-9]+$/.test(normalizedTag)) {
    return {
      valid: false,
      message: "Tag tima nije validan ili je zauzet",
    };
  }

  return validateOptionalBase64Image(logo, "Logo tima");
};
