import { MatchDto } from "../matches/MatchDto";
import { TournamentFormat } from "../../enums/TournamentFormat";
import { TournamentStatus } from "../../enums/TournamentStatus";
import { TournamentDto } from "./TournamentDto";
import { TournamentRegistrationDto } from "./TournamentRegistrationDto";

export class TournamentDetailsDto extends TournamentDto {
  constructor(
    id: number = 0,
    gameId: number = 0,
    gameName: string = "",
    gameLogo: string | null = null,
    name: string = "",
    format: TournamentFormat = TournamentFormat.SINGLE_ELIMINATION,
    status: TournamentStatus = TournamentStatus.DRAFT,
    maxTeams: number = 16,
    startDate: Date = new Date(),
    registrationDeadline: Date = new Date(),
    prizePool: number = 0,
    registeredTeams: number = 0,
    createdBy: number = 0,
    public registrations: TournamentRegistrationDto[] = [],
    public matches: MatchDto[] = [],
  ) {
    super(
      id,
      gameId,
      gameName,
      gameLogo,
      name,
      format,
      status,
      maxTeams,
      startDate,
      registrationDeadline,
      prizePool,
      registeredTeams,
      createdBy,
    );
  }
}