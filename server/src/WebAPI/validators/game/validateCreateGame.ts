import { ValidationResult } from "../../../Domain/types/ValidationResult";
import { validateOptionalBase64Image } from "../common/validateOptionalBase64Image";

export const validateCreateGame = (
  name: string,
  genre: string,
  logo: string | null | undefined,
  maxPlayers: number,
): ValidationResult => {
  const normalizedName = name.trim();
  const normalizedGenre = genre.trim();

  if (!normalizedName || normalizedName.length < 2 || normalizedName.length > 60) {
    return {
      valid: false,
      message: "Naziv igre mora imati izmedju 2 i 60 karaktera",
    };
  }

  if (!normalizedGenre || normalizedGenre.length < 2 || normalizedGenre.length > 40) {
    return {
      valid: false,
      message: "Zanr igre mora imati izmedju 2 i 40 karaktera",
    };
  }

  const logoValidation = validateOptionalBase64Image(logo, "Logo igre");

  if (!logoValidation.valid) {
    return logoValidation;
  }

  if (maxPlayers === undefined || maxPlayers === null) {
    return {
      valid: false,
      message: "Maksimalan broj igraca je obavezan",
    };
  }

  const parsedMaxPlayers = Number(maxPlayers);

  if (Number.isNaN(parsedMaxPlayers) || !Number.isInteger(parsedMaxPlayers)) {
    return {
      valid: false,
      message: "Maksimalan broj igraca mora biti ceo broj",
    };
  }

  if (parsedMaxPlayers < 1 || parsedMaxPlayers > 100) {
    return {
      valid: false,
      message: "Maksimalan broj igraca mora biti izmedju 1 i 100",
    };
  }

  return { valid: true };
};
