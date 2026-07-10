import { MatchStatus } from "../../enums/MatchStatus";

export class UserWatchlistResultDto {
  constructor(
    public tournamentId: number = 0,
    public tournamentName: string = "",
    public gameName: string = "",
    public gameLogo: string | null = null,
    public matchId: number = 0,
    public round: number = 1,
    public status: MatchStatus = MatchStatus.COMPLETED,
    public team1Id: number | null = null,
    public team1Name: string = "",
    public team1Logo: string | null = null,
    public team1Score: number | null = null,
    public team2Id: number | null = null,
    public team2Name: string = "",
    public team2Logo: string | null = null,
    public team2Score: number | null = null,
    public winnerTeamId: number | null = null,
    public winnerTeamName: string = "",
    public winnerTeamLogo: string | null = null,
    public scheduledAt: Date | null = null,
    public resultEnteredAt: Date | null = null
  ) {}
}