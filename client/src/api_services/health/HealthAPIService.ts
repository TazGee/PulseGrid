import axios from "axios";

import type { ApiResponse } from "../users/IUsersAPIService";
import type { IHealthAPIService } from "./IHealthAPIService";
import type { HealthDashboardDto } from "../../models/health/HealthTypes/HealthDashboardDto";
import { readItem } from "../../helpers/local_storage";

const BASE = import.meta.env.VITE_API_URL + "health";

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

export const healthApi: IHealthAPIService = {
  async getDbDashboard() {
    return axios
      .get<ApiResponse<HealthDashboardDto>>(`${BASE}/db`, { headers: authHeader() })
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to load DB dashboard"));
  },

  async getApiDashboard() {
    return axios
      .get<ApiResponse<HealthDashboardDto>>(`${BASE}/api`, { headers: authHeader() })
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to load API dashboard"));
  },

  async refresh() {
    return axios
      .post<ApiResponse<HealthDashboardDto>>(`${BASE}/refresh`, {}, { headers: authHeader() })
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to refresh health"));
  },
};