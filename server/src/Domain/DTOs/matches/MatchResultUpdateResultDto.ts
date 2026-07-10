export class MatchResultUpdateResultDto {
  public constructor(
    public success: boolean = false,
    public statusCode: number = 400,
    public message: string = "Match result update failed",
  ) {}
}