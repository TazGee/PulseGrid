export class CreateGameDto {
  constructor(
    public name: string            = "",
    public logo: string | null     = null,
    public genre: string           = "",
    public maxPlayers: number = 5,
  ) {}
}