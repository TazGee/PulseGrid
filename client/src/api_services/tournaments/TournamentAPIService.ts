import axios from "axios";

import type { ApiResponse } from "../users/IUsersAPIService";
import type { ITournamentAPIService } from "./ITournamentAPIService";

import type { TournamentDto } from "../../models/tournament/TournamentTypes/TournamentDto";
import type { CreateTournamentDto } from "../../models/tournament/TournamentTypes/CreateTournamentDto";
import type { TournamentRegistrationDto } from "../../models/tournament/TournamentTypes/TournamentRegistrationDto";
import type { RegistrationStatus } from "../../enums/RegistrationStatus";

import { readItem } from "../../helpers/local_storage";

const BASE = import.meta.env.VITE_API_URL + "tournaments";

const authHeader = () => {
  const token = readItem("authToken");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const err = <T>(e: Error | object | string | number | boolean | null | undefined, fallback: string): ApiResponse<T> => ({
  success: false,
  message: axios.isAxiosError(e)
    ? (e.response?.data as { message?: string })?.message ?? fallback
    : fallback,
});

export const tournamentApi: ITournamentAPIService = {
  async getAll() {
    return axios
      .get<ApiResponse<TournamentDto[]>>(BASE)
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to load tournaments"));
  },

  async getById(id) {
    return axios
      .get<ApiResponse<TournamentDto>>(`${BASE}/${id}`)
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to load tournament"));
  },

  async create(dto: CreateTournamentDto) {
    return axios
      .post<ApiResponse<TournamentDto>>(BASE, dto, { headers: authHeader() })
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to create tournament"));
  },

  async update(id: number, dto: CreateTournamentDto) {
    return axios
      .put<ApiResponse<void>>(`${BASE}/${id}`, dto, { headers: authHeader() })
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to update tournament"));
  },

  async delete(id: number) {
    return axios
      .delete<ApiResponse<void>>(`${BASE}/${id}`, { headers: authHeader() })
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to delete tournament"));
  },

  async registerTeam(tournamentId, teamId) {
    return axios
      .post<ApiResponse<void>>(`${BASE}/${tournamentId}/register`, { teamId }, { headers: authHeader() })
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to register team"));
  },

  async unregisterTeam(tournamentId, teamId) {
    return axios
      .delete<ApiResponse<void>>(`${BASE}/${tournamentId}/register/${teamId}`, { headers: authHeader() })
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to unregister team"));
  },

  async getRegistrations(tournamentId) {
    return axios
      .get<ApiResponse<TournamentRegistrationDto[]>>(`${BASE}/${tournamentId}/registrations`, { headers: authHeader() })
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to load registrations"));
  },

  async updateRegistrationStatus(tournamentId: number, teamId: number, status: RegistrationStatus) {
    return axios
      .patch<ApiResponse<void>>(`${BASE}/${tournamentId}/registrations/${teamId}`, { status }, { headers: authHeader() })
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to update registration"));
  },

  async updateRegistrationSeed(tournamentId: number, teamId: number, seed: number | null) {
    return axios
      .patch<ApiResponse<void>>(`${BASE}/${tournamentId}/registrations/${teamId}/seed`, { seed }, { headers: authHeader() })
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to update seed"));
  },

  async generateBracket(tournamentId: number) {
    return axios
      .post<ApiResponse<void>>(`${BASE}/${tournamentId}/generate-bracket`, {}, { headers: authHeader() })
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to generate bracket"));
  },
};
