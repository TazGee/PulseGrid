import { ValidationResult } from "../../../Domain/types/ValidationResult";

export type ParsedMatchScore = {
  team1Score: number;
  team2Score: number;
};

export const parseMatchScore = (score: Error | object | string | number | boolean | null | undefined): ParsedMatchScore => {
  if (typeof score !== "string") {
    return { team1Score: -1, team2Score: -1 };
  }

  const normalizedScore = score.trim();
  const match = normalizedScore.match(/^(\d+):(\d+)$/);

  if (!match) {
    return { team1Score: -1, team2Score: -1 };
  }

  const team1Score = Number(match[1]);
  const team2Score = Number(match[2]);

  if (!Number.isSafeInteger(team1Score) || !Number.isSafeInteger(team2Score)) {
    return { team1Score: -1, team2Score: -1 };
  }

  return { team1Score, team2Score };
};

export const validateMatchScore = (score: Error | object | string | number | boolean | null | undefined): ValidationResult => {
  const parsedScore = parseMatchScore(score);

  return validateMatchResult(parsedScore.team1Score, parsedScore.team2Score);
};

export const validateMatchResult = (
  team1Score: number,
  team2Score: number,
): ValidationResult => {
  const parsedTeam1Score = Number(team1Score);
  const parsedTeam2Score = Number(team2Score);

  if (!Number.isInteger(parsedTeam1Score) || !Number.isInteger(parsedTeam2Score)) {
    return {
      valid: false,
      message: "Unesite validan rezultat (npr. 2:0)",
    };
  }

  if (parsedTeam1Score < 0 || parsedTeam2Score < 0) {
    return {
      valid: false,
      message: "Unesite validan rezultat (npr. 2:0)",
    };
  }

  if (parsedTeam1Score === parsedTeam2Score) {
    return {
      valid: false,
      message: "Unesite validan rezultat (npr. 2:0)",
    };
  }

  return { valid: true };
};

export const validateCreateMatch = (
  tournamentId: number,
  team1Id: number,
  team2Id: number,
  round: number,
): ValidationResult => {
  if (!Number.isInteger(tournamentId) || tournamentId <= 0) {
    return {
      valid: false,
      message: "Tournament id nije validan",
    };
  }

  if (!Number.isInteger(team1Id) || team1Id <= 0) {
    return {
      valid: false,
      message: "Team 1 id nije validan",
    };
  }

  if (!Number.isInteger(team2Id) || team2Id <= 0) {
    return {
      valid: false,
      message: "Team 2 id nije validan",
    };
  }

  if (team1Id === team2Id) {
    return {
      valid: false,
      message: "Tim ne moze igrati sam protiv sebe",
    };
  }

  if (!Number.isInteger(round) || round <= 0) {
    return {
      valid: false,
      message: "Runda mora biti pozitivan ceo broj",
    };
  }

  return { valid: true };
};