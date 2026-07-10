import { NodeStatus } from "../enums/NodeStatus";

export type DbNodeRole = "master" | "slave";

export class DbNode {
  public status: NodeStatus = NodeStatus.OFFLINE;
  public lastCheck: Date = new Date();
  public responseTimeMs: number | null = null;

  public successfulOperations: number = 0;
  public failedOperations: number = 0;

  public successfulReads: number = 0;
  public failedReads: number = 0;

  public successfulWrites: number = 0;
  public failedWrites: number = 0;

  public constructor(
    public readonly name: string,
    public readonly host: string,
    public readonly port: number,
    public readonly role: DbNodeRole,
  ) {}
}