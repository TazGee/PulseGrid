import type { ApiResponse } from "../../types/api/ApiResponse";
import type { UserWatchlistDto } from "../../models/userwatchlist/UserWatchlistTypes/UserWatchlistDto";
import type { UserWatchlistResultDto } from "../../models/userwatchlist/UserWatchlistTypes/UserWatchlistResultDto";

export type WatchStatusDto = {
  watching: boolean;
};

export interface IWatchlistAPIService {
  getMyWatchlist(): Promise<ApiResponse<UserWatchlistDto[]>>;
  getMyWatchlistResults(limit?: number): Promise<ApiResponse<UserWatchlistResultDto[]>>;
  isWatching(tournamentId: number): Promise<ApiResponse<WatchStatusDto>>;
  add(tournamentId: number): Promise<ApiResponse<void>>;
  remove(tournamentId: number): Promise<ApiResponse<void>>;
}
