import { TournamentFormat } from "../enums/TournamentFormat";
import { TournamentStatus } from "../enums/TournamentStatus";

export class Tournament {
  constructor(
    public id: number = 0,
    public gameId: number = 0,
    public name: string = "",
    public format: TournamentFormat = TournamentFormat.SINGLE_ELIMINATION,
    public status: TournamentStatus = TournamentStatus.DRAFT,
    public maxTeams: number = 16,
    public registrationDeadline: Date = new Date(),
    public prizePool: number = 0,
    public startDate: Date = new Date(),
    public createdBy: number = 0,
  ) {}
}