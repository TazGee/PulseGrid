import axios from "axios";
import type { IAuditAPIService, AuditLogFilters } from "./IAuditAPIService";
import type { ApiResponse } from "../../types/api/ApiResponse";
import type { AuditLogDto } from "../../models/audit/AuditTypes/AuditLogDto";
import type { PaginatedListDto } from "../../types/api/PaginatedListDto";
import { readItem } from "../../helpers/local_storage";
 
const BASE = import.meta.env.VITE_API_URL + "audit-logs";
 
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
 
export const auditApi: IAuditAPIService = {
  async getAll(filters: AuditLogFilters = {}) {
    const params = new URLSearchParams();
    if (filters.page)       params.set("page",       String(filters.page));
    if (filters.limit)      params.set("limit",      String(filters.limit));
    if (filters.userId)     params.set("userId",     String(filters.userId));
    if (filters.action)     params.set("action",     filters.action);
    if (filters.entityType) params.set("entityType", filters.entityType);
    if (filters.status)     params.set("status",     filters.status);
 
    return axios
      .get<ApiResponse<PaginatedListDto<AuditLogDto>>>(`${BASE}?${params}`, {
        headers: authHeader(),
      })
      .then((r) => r.data)
      .catch((e) => err(e, "Greška pri učitavanju audit logova"));
  },
 
  async getById(id: number) {
    return axios
      .get<ApiResponse<AuditLogDto>>(`${BASE}/${id}`, {
        headers: authHeader(),
      })
      .then((r) => r.data)
      .catch((e) => err(e, "Greška pri učitavanju audit loga"));
  },
};