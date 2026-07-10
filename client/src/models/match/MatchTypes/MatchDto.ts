import type { MatchStatus } from "../../../enums/MatchStatus";
import type { MatchPlayerDto } from "./MatchPlayerDto";

export type MatchDto = {
  id: number;
  tournamentId: number;
  team1Id: number | null;
  team1Name: string;
  team1Logo: string | null;
  team2Id: number | null;
  team2Name: string;
  team2Logo: string | null;
  winnerTeamId: number | null;
  winnerTeamName: string;
  winnerTeamLogo: string | null;
  team1Score: number | null;
  team2Score: number | null;
  round: number;
  scheduledAt: Date | null;
  playedAt: Date | null;
  status: MatchStatus;
  players: MatchPlayerDto[];
};