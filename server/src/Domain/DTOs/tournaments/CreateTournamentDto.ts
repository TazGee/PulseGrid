import { TournamentFormat } from "../../enums/TournamentFormat";
import { TournamentStatus } from "../../enums/TournamentStatus";

export class CreateTournamentDto {
  constructor(
    public gameId: number = 0,
    public name: string = "",
    public format: TournamentFormat = TournamentFormat.SINGLE_ELIMINATION,
    public status: TournamentStatus = TournamentStatus.REGISTRATION_OPEN,
    public maxTeams: number = 16,
    public startDate: Date = new Date(),
    public registrationDeadline: Date = new Date(),
    public prizePool: number = 0,
  ) {}
}