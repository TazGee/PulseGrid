import type { TournamentFormat } from "../../../enums/TournamentFormat";
import type { TournamentStatus } from "../../../enums/TournamentStatus";

export type TournamentDto = {
  id: number;
  gameId: number;
  gameName: string;
  gameLogo: string | null;
  name: string;
  format: TournamentFormat;
  status: TournamentStatus;
  maxTeams: number;
  startDate: Date;
  registrationDeadline: Date;
  prizePool: number;
  currentTeams: number;
  createdAt: Date;
};