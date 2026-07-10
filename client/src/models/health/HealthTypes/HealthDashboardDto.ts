import type { HealthNodeDto } from "./HealthNodeDto";

export type HealthDashboardDto = {
  nodes: HealthNodeDto[];
  slaveRoundRobinIndex: number;
  checkedAt: Date;
};