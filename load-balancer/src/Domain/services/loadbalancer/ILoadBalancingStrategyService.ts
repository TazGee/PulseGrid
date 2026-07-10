import { IncomingMessage } from "http";
import { ApiNode } from "../../models/ApiNode";

export interface ILoadBalancingStrategyService {
  select(nodes: ApiNode[], req: IncomingMessage): ApiNode;
}
