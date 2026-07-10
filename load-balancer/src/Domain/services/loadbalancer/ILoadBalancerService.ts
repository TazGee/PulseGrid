import { IncomingMessage } from "http";
import { LoadBalancingStrategy } from "../../enums/LoadBalancingStrategy";
import { ApiNode } from "../../models/ApiNode";
import { ApiNodeHealthDto } from "../../DTOs/health/ApiNodeHealthDto";

export interface ILoadBalancerService {
  startHealthChecks(): Promise<void>;
  getStrategy(): LoadBalancingStrategy;
  getNodesSnapshot(): ApiNodeHealthDto[];
  selectNode(req: IncomingMessage): ApiNode | undefined;
}
