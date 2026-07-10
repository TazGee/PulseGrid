import { TournamentFormat } from "../../enums/TournamentFormat";
import { TournamentStatus } from "../../enums/TournamentStatus";

export class TournamentDto {
  constructor(
    public id: number = 0,
    public gameId: number = 0,
    public gameName: string = "",
    public gameLogo: string | null = null,
    public name: string = "",
    public format: TournamentFormat = TournamentFormat.SINGLE_ELIMINATION,
    public status: TournamentStatus = TournamentStatus.DRAFT,
    public maxTeams: number = 16,
    public startDate: Date = new Date(),
    public registrationDeadline: Date = new Date(),
    public prizePool: number = 0,
    public currentTeams: number = 0,
    public createdBy: number = 0,
  ) {}
}