import { UserWatchlist } from "../../models/UserWatchlist";
import { UserWatchlistResult } from "../../models/UserWatchlistResult";

export interface IUserWatchlistRepository {
  findByUserId(userId: number): Promise<UserWatchlist[]>;
  findLatestResultsByUserId(userId: number, limit: number): Promise<UserWatchlistResult[]>;
  findLatestResultPerTournamentByUserId(userId: number): Promise<UserWatchlistResult[]>;
  isWatching(userId: number, tournamentId: number): Promise<boolean>;
  add(entry: UserWatchlist): Promise<boolean>;
  remove(userId: number, tournamentId: number): Promise<boolean>;
}