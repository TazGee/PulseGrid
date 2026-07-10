import { UserWatchlistDto } from "../../DTOs/userwatchlists/UserWatchlistDto";
import { UserWatchlistResultDto } from "../../DTOs/userwatchlists/UserWatchlistResultDto";

export interface IUserWatchlistService {
  getMyWatchlist(userId: number): Promise<UserWatchlistDto[]>;
  getMyWatchlistResults(userId: number, limit?: number): Promise<UserWatchlistResultDto[]>;
  isWatching(userId: number, tournamentId: number): Promise<boolean>;
  watchTournament(userId: number, tournamentId: number): Promise<boolean>;
  unwatchTournament(userId: number, tournamentId: number): Promise<boolean>;
}