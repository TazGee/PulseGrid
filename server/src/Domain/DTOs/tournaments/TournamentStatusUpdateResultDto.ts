export class TournamentStatusUpdateResultDto {
  public constructor(
    public success: boolean = false,
    public statusCode: number = 400,
    public message: string = "Tournament status update failed",
  ) {}
}