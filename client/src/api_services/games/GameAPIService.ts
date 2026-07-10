import axios from "axios";

import type { ApiResponse } from "../users/IUsersAPIService";
import type { IGameAPIService } from "./IGameAPIService";
import type { GameDto } from "../../models/game/GameTypes/GameDto";
import { readItem } from "../../helpers/local_storage";
import type { CreateGameDto } from '../../models/game/GameTypes/CreateGameDto';

const BASE = import.meta.env.VITE_API_URL + "games";

const authHeader = () => {
  const token = readItem("authToken");

  return token
    ? {
        Authorization: `Bearer ${token}`,
      }
    : {};
};

const err = <T>(
  e: Error | object | string | number | boolean | null | undefined,
  fallback: string,
): ApiResponse<T> => ({
  success: false,
  message: axios.isAxiosError(e)
    ? (e.response?.data as { message?: string })?.message ?? fallback
    : fallback,
});

export const gameApi: IGameAPIService = {
  async getAll() {
    return axios.get<ApiResponse<GameDto[]>>(BASE)
      .then((r) => r.data).catch((e) => err(e, "Failed to load games"));
  },

  async getById(id) {
    return axios.get<ApiResponse<GameDto>>(`${BASE}/${id}`)
      .then((r) => r.data).catch((e) => err(e, "Failed to load game"));
  },

  async create(data: CreateGameDto) {
    return axios
      .post<ApiResponse<GameDto>>(BASE, data, {headers: authHeader(),},)
      .then((r) => r.data).catch((e) => err(e, "Failed to create game"));
  },

  async update(id, data: CreateGameDto) {
    return axios
      .put<ApiResponse<void>>(`${BASE}/${id}`, data, {headers: authHeader(),},)
      .then((r) => r.data).catch((e) => err(e, "Failed to update game"));
  },

  async delete(id) {
    return axios.delete<ApiResponse<void>>(`${BASE}/${id}`,{headers: authHeader(),},)
      .then((r) => r.data).catch((e) => err(e, "Failed to delete game"));
  },
};