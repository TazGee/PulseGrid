import type { MatchStatus } from "../../../enums/MatchStatus";

export type UserWatchlistResultDto = {
  tournamentId: number;
  tournamentName: string;
  gameName: string;
  gameLogo: string | null;
  matchId: number;
  round: number;
  status: MatchStatus;
  team1Id: number | null;
  team1Name: string;
  team1Logo: string | null;
  team1Score: number | null;
  team2Id: number | null;
  team2Name: string;
  team2Logo: string | null;
  team2Score: number | null;
  winnerTeamId: number | null;
  winnerTeamName: string;
  winnerTeamLogo: string | null;
  scheduledAt: Date | string | null;
  resultEnteredAt: Date | string | null;
};
