import { MatchStatus } from "../../enums/MatchStatus";
import { MatchDto } from "./MatchDto";
import { MatchPlayerDto } from "./MatchPlayerDto";

export class MatchDetailsDto extends MatchDto {
  constructor(
    id: number = 0,
    tournamentId: number = 0,
    team1Id: number | null = null,
    team1Name: string = "",
    team1Logo: string | null = null,
    team2Id: number | null = null,
    team2Name: string = "",
    team2Logo: string | null = null,
    winnerTeamId: number | null = null,
    winnerTeamName: string = "",
    winnerTeamLogo: string | null = null,
    team1Score: number | null = null,
    team2Score: number | null = null,
    round: number = 1,
    status: MatchStatus = MatchStatus.SCHEDULED,
    scheduledAt: Date | null = null,
    public players: MatchPlayerDto[] = [],
  ) {
    super(
      id,
      tournamentId,
      team1Id,
      team1Name,
      team1Logo,
      team2Id,
      team2Name,
      team2Logo,
      winnerTeamId,
      winnerTeamName,
      winnerTeamLogo,
      team1Score,
      team2Score,
      round,
      status,
      scheduledAt,
    );
  }
}