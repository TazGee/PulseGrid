import { HealthDashboardDto } from "../../DTOs/health/HealthDashboardDto";

export interface IHealthService {
  getDashboard(): HealthDashboardDto;
  refresh(): Promise<HealthDashboardDto>;
}