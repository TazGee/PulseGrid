import type { ApiResponse } from "../users/IUsersAPIService";
import type { HealthDashboardDto } from "../../models/health/HealthTypes/HealthDashboardDto";

export interface IHealthAPIService {
  getDbDashboard(): Promise<ApiResponse<HealthDashboardDto>>;
  getApiDashboard(): Promise<ApiResponse<HealthDashboardDto>>;
  refresh(): Promise<ApiResponse<HealthDashboardDto>>;
}