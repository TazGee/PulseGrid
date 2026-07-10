import axios from "axios";

import type { ApiResponse } from "../users/IUsersAPIService";
import type { ITeamAPIService } from "./ITeamAPIService";
import type { TeamDto } from "../../models/team/TeamTypes/TeamDto";
import type { CreateTeamDto } from "../../models/team/TeamTypes/CreateTeamDto";
import type { TeamInvitationDto } from "../../models/team/TeamTypes/TeamInvitationDto";
import { readItem } from "../../helpers/local_storage";
import type { PublicTeamProfileDto } from "../../models/team/TeamTypes/PublicTeamProfileDto";

const BASE = import.meta.env.VITE_API_URL + "teams";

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

export const teamApi: ITeamAPIService = {
  async getAll() {
    return axios.get<ApiResponse<TeamDto[]>>(BASE).then((r) => r.data).catch((e) => err(e, "Failed to load teams"));
  },

  async getById(id) {
    return axios.get<ApiResponse<TeamDto>>(`${BASE}/${id}`).then((r) => r.data).catch((e) => err(e, "Failed to load team"));
  },

  async create(dto: CreateTeamDto) {
    return axios.post<ApiResponse<TeamDto>>(BASE, dto, { headers: authHeader() }).then((r) => r.data).catch((e) => err(e, "Failed to create team"));
  },

  async update(id, dto) {
    return axios.put<ApiResponse<void>>(`${BASE}/${id}`, dto, { headers: authHeader() }).then((r) => r.data).catch((e) => err(e, "Failed to update team"));
  },

  async join(teamId) {
    return axios.post<ApiResponse<void>>(`${BASE}/${teamId}/join`, {}, { headers: authHeader() }).then((r) => r.data).catch((e) => err(e, "Failed to join team"));
  },

  async leave(teamId) {
    return axios.post<ApiResponse<void>>(`${BASE}/${teamId}/leave`, {}, { headers: authHeader() }).then((r) => r.data).catch((e) => err(e, "Failed to leave team"));
  },

  async removeMember(teamId, userId) {
    return axios.delete<ApiResponse<void>>(`${BASE}/${teamId}/members/${userId}`, { headers: authHeader() }).then((r) => r.data).catch((e) => err(e, "Failed to remove member"));
  },

  async transferCaptain(teamId, userId) {
    return axios.patch<ApiResponse<void>>(`${BASE}/${teamId}/captain`, { newCaptainId: userId }, { headers: authHeader() }).then((r) => r.data).catch((e) => err(e, "Failed to transfer captainship"));
  },

  async getMyTeams() {
    return axios.get<ApiResponse<TeamDto[]>>(BASE, { headers: authHeader() }).then((r) => r.data).catch((e) => err(e, "Failed to load user teams"));
  },

  async getMyInvitations() {
    return axios.get<ApiResponse<TeamInvitationDto[]>>(`${BASE}/invitations`, { headers: authHeader() }).then((r) => r.data).catch((e) => err(e, "Failed to load invitations"));
  },

  async getPublicProfile(id: number) {
  return axios.get<ApiResponse<PublicTeamProfileDto>>(`${BASE}/${id}/public`,).then((r) => r.data).catch((e) =>err(e, "Failed to fetch public team profile"),);
},

  async sendInvitation(teamId, username) {
    return axios.post<ApiResponse<void>>(`${BASE}/${teamId}/invite`, { username }, { headers: authHeader() }).then((r) => r.data).catch((e) => err(e, "Failed to send invitation"));
  },

  async respondInvitation(teamId, response) {
    return axios.post<ApiResponse<void>>(`${BASE}/${teamId}/invite/respond`, { response }, { headers: authHeader() }).then((r) => r.data).catch((e) => err(e, "Failed to respond to invitation"));
  },
};