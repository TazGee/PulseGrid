export class GameDto {
  constructor(
    public id: number              = 0,
    public name: string            = "",
    public logo: string | null     = null,
    public genre: string           = "",
    public maxPlayersPerTeam: number = 5,
    public activeTournaments: number = 0,  // agregat koji se puni u servisu
  ) {}
}