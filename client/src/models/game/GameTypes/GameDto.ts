export type GameDto = {
  id: number;
  name: string;
  logo: string | null;
  genre: string;
  maxPlayersPerTeam: number;
  activeTournaments: number;
};