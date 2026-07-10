export type MatchPlayerDto = {
  userId: number;
  username: string;
  name: string;
  profilePicture: string | null;
  teamId: number;
  performanceNotes: string | null;
};