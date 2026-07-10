import { ApiNodeStatus } from "../../enums/ApiNodeStatus";

export class ApiNodeHealthDto {
  public constructor(
    public name: string,
    public url: string,
    public host: string,
    public port: number,
    public weight: number,
    public status: ApiNodeStatus,
    public activeConnections: number,
    public successfulOperations: number,
    public failedOperations: number,
    public lastCheck: Date | null,
    public responseTimeMs: number | null,
  ) {}
}
