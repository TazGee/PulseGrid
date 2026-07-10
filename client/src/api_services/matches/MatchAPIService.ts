import axios from "axios";

import type { ApiResponse } from "../users/IUsersAPIService";
import type { IMatchAPIService } from "./IMatchAPIService";

import type { MatchDto } from "../../models/match/MatchTypes/MatchDto";
import type { MatchPlayerDto } from "../../models/match/MatchTypes/MatchPlayerDto";
import type { CreateMatchDto } from "../../models/match/MatchTypes/CreateMatchDto";
import type { MatchStatus } from "../../enums/MatchStatus";

import { readItem } from "../../helpers/local_storage";

const API_BASE = import.meta.env.VITE_API_URL;
const BASE = API_BASE + "matches";

const authHeader = (): { Authorization?: string } => {
  const token = readItem("authToken");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const failed = <T>(message: string): ApiResponse<T> => ({
  success: false,
  message,
});

export const matchApi: IMatchAPIService = {
  async getById(id) {
    return axios
      .get<ApiResponse<MatchDto>>(`${BASE}/${id}`)
      .then((r) => r.data)
      .catch(() => failed("Greška pri učitavanju meča."));
  },

  async getByTournament(tournamentId) {
    return axios
      .get<ApiResponse<MatchDto[]>>(`${BASE}/tournament/${tournamentId}`)
      .then((r) => r.data)
      .catch(() => failed("Greška pri učitavanju mečeva."));
  },

  async getByTeam(teamId) {
    return axios
      .get<ApiResponse<MatchDto[]>>(`${API_BASE}teams/${teamId}/matches`, {
        headers: authHeader(),
      })
      .then((r) => r.data)
      .catch(() => failed("Greška pri učitavanju mečeva tima."));
  },

  async create(dto: CreateMatchDto) {
    return axios
      .post<ApiResponse<MatchDto>>(BASE, dto, {
        headers: authHeader(),
      })
      .then((r) => r.data)
      .catch(() => failed("Greška pri kreiranju meča."));
  },

  async updateResult(matchId, team1Score, team2Score, winnerTeamId) {
    return axios
      .patch<ApiResponse<void>>(
        `${BASE}/${matchId}/result`,
        {
          team1Score,
          team2Score,
          winnerTeamId,
        },
        {
          headers: authHeader(),
        },
      )
      .then((r) => r.data)
      .catch(() => failed("Rezultat nije sačuvan. Proveri da meč nije već završen i da rezultat nije nerešen."));
  },

  async updateStatus(matchId, status: MatchStatus) {
    return axios
      .patch<ApiResponse<void>>(
        `${BASE}/${matchId}/status`,
        {
          status,
        },
        {
          headers: authHeader(),
        },
      )
      .then((r) => r.data)
      .catch(() => failed("Status meča nije izmenjen."));
  },

  async getPlayers(matchId) {
    return axios
      .get<ApiResponse<MatchPlayerDto[]>>(`${BASE}/${matchId}/players`)
      .then((r) => r.data)
      .catch(() => failed("Greška pri učitavanju igrača."));
  },

  async addPlayer(matchId, teamId, userId, performanceNotes) {
    return axios
      .post<ApiResponse<void>>(
        `${BASE}/${matchId}/players`,
        {
          teamId,
          userId,
          performanceNotes,
        },
        {
          headers: authHeader(),
        },
      )
      .then((r) => r.data)
      .catch(() => failed("Igrač nije dodat za meč."));
  },

  async updatePlayerNotes(matchId, userId, performanceNotes) {
    return axios
      .patch<ApiResponse<void>>(
        `${BASE}/${matchId}/players/${userId}`,
        {
          performanceNotes,
        },
        {
          headers: authHeader(),
        },
      )
      .then((r) => r.data)
      .catch(() => failed("Beleška nije sačuvana."));
  },

  async removePlayer(matchId, userId) {
    return axios
      .delete<ApiResponse<void>>(`${BASE}/${matchId}/players/${userId}`, {
        headers: authHeader(),
      })
      .then((r) => r.data)
      .catch(() => failed("Igrač nije uklonjen sa meča."));
  },

  async generateBracket(tournamentId) {
    return axios
      .post<ApiResponse<void>>(
        `${API_BASE}tournaments/${tournamentId}/generate-bracket`,
        {},
        {
          headers: authHeader(),
        },
      )
      .then((r) => r.data)
      .catch(() => failed("Bracket nije generisan. Proveri confirmed timove i da mečevi već ne postoje."));
  },
};
