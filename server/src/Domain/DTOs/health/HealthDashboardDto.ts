import { HealthNodeDto } from "./HealthNodeDto";

export class HealthDashboardDto {
  public constructor(
    public nodes: HealthNodeDto[] = [],
    public slaveRoundRobinIndex: number = 0,
    public checkedAt: Date = new Date(),
  ) {}
}