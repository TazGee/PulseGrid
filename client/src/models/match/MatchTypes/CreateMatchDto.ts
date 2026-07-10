export type CreateMatchDto = {
  tournamentId: number;
  team1Id: number | null;
  team2Id: number | null;
  round: number;
  scheduledAt: Date | null;
};