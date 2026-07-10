import axios from "axios";
import type { IUsersAPIService, ApiResponse } from "./IUsersAPIService";
import type { UserDto } from "../../models/user/UserTypes";
import { readItem } from "../../helpers/local_storage";
import type { UserRole } from "../../enums/UserRole";

const BASE = import.meta.env.VITE_API_URL + "users";

const authHeader = () => {
  const token = readItem("authToken");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const err = <T>(e: Error | object | string | number | boolean | null | undefined, fallback: string): ApiResponse<T> => ({
  success: false,
  message: axios.isAxiosError(e) ? (e.response?.data as { message?: string })?.message ?? fallback : fallback,
});

export const usersApi: IUsersAPIService = {
  async getAll() {
    return axios.get<ApiResponse<UserDto[]>>(BASE, { headers: authHeader() })
      .then(r => r.data).catch(e => err(e, "Failed to load users"));
  },
  async getById(id) {
    return axios.get<ApiResponse<UserDto>>(`${BASE}/${id}`, { headers: authHeader() })
      .then(r => r.data).catch(e => err(e, "Failed to load user"));
  },
  async deactivate(id) {
    return axios.patch<ApiResponse<void>>(`${BASE}/${id}/deactivate`, {}, { headers: authHeader() })
      .then(r => r.data).catch(e => err(e, "Failed to deactivate user"));
  },

  async updateRole(id: number, role: UserRole) {
    return axios
      .put<ApiResponse<void>>(
        `${BASE}/${id}/role`,
        { role },
        { headers: authHeader() },
      )
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to update user role"));
  },

  async updateProfile(token, data) {
    try {
      const response = await axios.put(
        `${BASE}/profile`,
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );

      return response.data;
    } catch (e) {
      const errorDetail =
        e instanceof Error ||
        typeof e === "object" ||
        typeof e === "string" ||
        typeof e === "number" ||
        typeof e === "boolean"
          ? e
          : null;

      return err(errorDetail, "Profile update failed");
    }
  },
};
