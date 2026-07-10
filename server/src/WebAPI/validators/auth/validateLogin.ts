import { ValidationResult } from "../../../Domain/types/ValidationResult";

export const validateLogin = (username: string, password: string): ValidationResult => {
  const normalizedUsername = username.trim();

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

  if (!password || password.length < 8) {
    return {
      valid: false,
      message: "Lozinka ne ispunjava uslove",
    };
  }

  return { valid: true };
};