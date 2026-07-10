export class MatchPlayerDto {
  constructor(
    public userId: number                  = 0,
    public username: string                = "",
    public name: string                    = "",
    public profilePicture: string | null   = null,
    public teamId: number                  = 0,
    public performanceNotes: string | null = null,
  ) {}
}