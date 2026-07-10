import { URL } from "url";
import { ApiNodeStatus } from "../enums/ApiNodeStatus";

export class ApiNode {
  public constructor(
    public name: string,
    public url: URL,
    public weight: number,
    public status: ApiNodeStatus = ApiNodeStatus.OFFLINE,
    public activeConnections: number = 0,
    public successfulOperations: number = 0,
    public failedOperations: number = 0,
    public lastCheck: Date | null = null,
    public responseTimeMs: number | null = null,
  ) {}
}
