import { NodeStatus } from "../../enums/NodeStatus";

export class HealthNodeDto {
  public constructor(
    public name: string = "",
    public host: string = "",
    public port: number = 0,
    public role: string = "",
    public status: NodeStatus = NodeStatus.OFFLINE,
    public lastCheck: Date = new Date(),
    public responseTimeMs: number | null = null,
    public successfulOperations: number = 0,
    public failedOperations: number = 0,
    public successfulReads: number = 0,
    public failedReads: number = 0,
    public successfulWrites: number = 0,
    public failedWrites: number = 0,
  ) {}
}