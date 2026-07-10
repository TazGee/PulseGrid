import { ValidationResult } from "../../../Domain/types/ValidationResult";

export const validateTournamentId = (id: string): ValidationResult => {
  const parsedId = Number(id);

  if (Number.isNaN(parsedId) || !Number.isInteger(parsedId) || parsedId <= 0) {
    return {
      valid: false,
      message: "Tournament id mora biti pozitivan ceo broj",
    };
  }

  return {
    valid: true,
  };
};