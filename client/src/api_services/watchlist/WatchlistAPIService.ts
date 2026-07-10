import axios from "axios";

import type { ApiResponse } from "../../types/api/ApiResponse";
import type { IWatchlistAPIService, WatchStatusDto } from "./IWatchlistAPIService";
import type { UserWatchlistDto } from "../../models/userwatchlist/UserWatchlistTypes/UserWatchlistDto";
import type { UserWatchlistResultDto } from "../../models/userwatchlist/UserWatchlistTypes/UserWatchlistResultDto";
import { readItem } from "../../helpers/local_storage";

const BASE = import.meta.env.VITE_API_URL;

const authHeader = (): { Authorization?: string } => {
  const token = readItem("authToken");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const failed = <T>(message: string): ApiResponse<T> => ({
  success: false,
  message,
});

export const watchlistApi: IWatchlistAPIService = {
  async getMyWatchlist() {
    return axios
      .get<ApiResponse<UserWatchlistDto[]>>(`${BASE}users/me/watchlist`, {
        headers: authHeader(),
      })
      .then((r) => r.data)
      .catch(() => failed("Greška pri učitavanju watchlist-e."));
  },

  async getMyWatchlistResults(limit = 20) {
    return axios
      .get<ApiResponse<UserWatchlistResultDto[]>>(
        `${BASE}users/me/watchlist/results?limit=${limit}`,
        {
          headers: authHeader(),
        },
      )
      .then((r) => r.data)
      .catch(() => failed("Greška pri učitavanju rezultata watchlist-e."));
  },

  async isWatching(tournamentId) {
    return axios
      .get<ApiResponse<WatchStatusDto>>(`${BASE}tournaments/${tournamentId}/watch`, {
        headers: authHeader(),
      })
      .then((r) => r.data)
      .catch(() => failed("Greška pri proveri watchlist statusa."));
  },

  async add(tournamentId) {
    return axios
      .post<ApiResponse<void>>(
        `${BASE}tournaments/${tournamentId}/watch`,
        {},
        {
          headers: authHeader(),
        },
      )
      .then((r) => r.data)
      .catch(() => failed("Turnir nije dodat na watchlist-u."));
  },

  async remove(tournamentId) {
    return axios
      .delete<ApiResponse<void>>(`${BASE}tournaments/${tournamentId}/watch`, {
        headers: authHeader(),
      })
      .then((r) => r.data)
      .catch(() => failed("Turnir nije uklonjen sa watchlist-e."));
  },
};
