export class CreateMatchDto {
  constructor(
    public tournamentId: number = 0,
    public team1Id: number | null = null,
    public team2Id: number | null = null,
    public round: number = 1,
    public scheduledAt: Date | null = null,
  ) {}
}