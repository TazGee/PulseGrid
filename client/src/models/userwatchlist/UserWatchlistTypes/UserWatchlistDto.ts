import type { TournamentStatus } from "../../../enums/TournamentStatus";
import type { UserWatchlistResultDto } from "./UserWatchlistResultDto";

export type UserWatchlistDto = {
  tournamentId: number;
  tournamentName: string;
  gameName: string;
  gameLogo: string | null;
  status: TournamentStatus;
  addedAt: Date | string;
  latestResult: UserWatchlistResultDto | null;
};
