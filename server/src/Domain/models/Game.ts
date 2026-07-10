export class Game {
  constructor(
    public id: number              = 0,
    public name: string            = "",
    public logo: string | null     = null,
    public genre: string           = "",
    public maxPlayers: number = 5,
  ) {}
}