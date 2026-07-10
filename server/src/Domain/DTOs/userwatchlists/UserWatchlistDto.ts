import { TournamentStatus } from "../../enums/TournamentStatus";
import { UserWatchlistResultDto } from "./UserWatchlistResultDto";

export class UserWatchlistDto {
  constructor(
    public tournamentId: number = 0,
    public tournamentName: string = "",
    public gameName: string = "",
    public gameLogo: string | null = null,
    public status: TournamentStatus = TournamentStatus.DRAFT,
    public addedAt: Date = new Date(),
    public latestResult: UserWatchlistResultDto | null = null
  ) {}
}