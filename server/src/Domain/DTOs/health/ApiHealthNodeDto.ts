import { NodeStatus } from "../../enums/NodeStatus";

export class ApiHealthNodeDto {
  public constructor(
    public name: string = "",
    public url: string = "",
    public host: string = "",
    public port: number = 0,
    public role: string = "api",
    public status: NodeStatus = NodeStatus.OFFLINE,
    public lastCheck: Date | null = null,
    public responseTimeMs: number | null = null,
    public activeConnections: number = 0,
    public weight: number = 1,
    public successfulOperations: number = 0,
    public failedOperations: number = 0,
  ) {}
}