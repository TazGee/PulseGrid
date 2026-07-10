import { ValidationResult } from "../../../Domain/types/ValidationResult";
import { TournamentFormat } from "../../../Domain/enums/TournamentFormat";

const isPowerOfTwo = (value: number): boolean => {
  return value >= 4 && (value & (value - 1)) === 0;
};

export const validateCreateTournament = (
  name: string,
  gameId: number,
  format: string,
  maxTeams: number,
  startDate: string,
  registrationDeadline: string,
  prizePool: number,
): ValidationResult => {
  const normalizedName = name.trim();

  if (!normalizedName || normalizedName.length < 3 || normalizedName.length > 120) {
    return {
      valid: false,
      message: "Naziv turnira je obavezan",
    };
  }

  if (!Number.isInteger(gameId) || gameId <= 0) {
    return {
      valid: false,
      message: "Game id mora biti pozitivan ceo broj",
    };
  }

  if (!format || typeof format !== "string") {
    return {
      valid: false,
      message: "Izaberite validan format",
    };
  }

  if (!Object.values(TournamentFormat).includes(format as TournamentFormat)) {
    return {
      valid: false,
      message: "Izaberite validan format",
    };
  }

  if (!Number.isInteger(maxTeams) || maxTeams < 4 || maxTeams > 256) {
    return {
      valid: false,
      message: "Broj timova mora biti stepen broja 2 (4, 8, 16...)",
    };
  }

  if (
    (format === TournamentFormat.SINGLE_ELIMINATION ||
      format === TournamentFormat.DOUBLE_ELIMINATION) &&
    !isPowerOfTwo(maxTeams)
  ) {
    return {
      valid: false,
      message: "Broj timova mora biti stepen broja 2 (4, 8, 16...)",
    };
  }

  if (!startDate || typeof startDate !== "string") {
    return {
      valid: false,
      message: "Datum pocetka turnira je obavezan",
    };
  }

  if (!registrationDeadline || typeof registrationDeadline !== "string") {
    return {
      valid: false,
      message: "Rok prijave mora biti pre pocetka turnira",
    };
  }

  const parsedStartDate = new Date(startDate);
  const parsedRegistrationDeadline = new Date(registrationDeadline);

  if (Number.isNaN(parsedStartDate.getTime())) {
    return {
      valid: false,
      message: "Datum pocetka turnira nije validan",
    };
  }

  if (Number.isNaN(parsedRegistrationDeadline.getTime())) {
    return {
      valid: false,
      message: "Rok prijave nije validan",
    };
  }

  const now = new Date();

  if (parsedStartDate <= now) {
    return {
      valid: false,
      message: "Datum pocetka turnira ne moze biti u proslosti",
    };
  }

  if (parsedRegistrationDeadline <= now || parsedRegistrationDeadline >= parsedStartDate) {
    return {
      valid: false,
      message: "Rok prijave mora biti pre pocetka turnira",
    };
  }

  if (!Number.isInteger(prizePool) || prizePool < 0) {
    return {
      valid: false,
      message: "Nagradni fond mora biti ceo broj veci ili jednak 0",
    };
  }

  return { valid: true };
};