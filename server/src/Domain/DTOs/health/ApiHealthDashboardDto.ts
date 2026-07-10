import { ApiHealthNodeDto } from "./ApiHealthNodeDto";

export class ApiHealthDashboardDto {
  public constructor(
    public strategy: string = "not_configured",
    public nodes: ApiHealthNodeDto[] = [],
    public checkedAt: Date = new Date(),
  ) {}
}