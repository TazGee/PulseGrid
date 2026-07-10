import type { TournamentFormat } from "../../../enums/TournamentFormat";
import type { TournamentStatus } from "../../../enums/TournamentStatus";

export type CreateTournamentDto = {
  gameId: number;
  name: string;
  format: TournamentFormat;
  status: TournamentStatus;
  maxTeams: number;
  startDate: Date;
  registrationDeadline: Date;
  prizePool: number;
};