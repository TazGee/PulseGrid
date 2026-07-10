export type CreateGameDto = {
  name: string;
  logo: string | null;
  genre: string;
  maxPlayers: number;
};