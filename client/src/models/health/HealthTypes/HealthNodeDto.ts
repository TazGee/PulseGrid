import type { NodeStatus } from "../../../enums/NodeStatus";

export type HealthNodeDto = {
  name: string;
  host: string;
  port: number;
  role: string;
  status: NodeStatus;
  lastCheck: Date;
  responseTimeMs: number | null;
  successfulOperations: number;
  failedOperations: number;
  successfulReads: number;
  failedReads: number;
  successfulWrites: number;
  failedWrites: number;
};