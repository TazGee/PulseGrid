import { IncomingMessage } from "http";
import { ApiNode } from "../../../Domain/models/ApiNode";
import { ILoadBalancingStrategyService } from "../../../Domain/services/loadbalancer/ILoadBalancingStrategyService";
import { ClientIpResolver } from "../ClientIpResolver";
import { StringHasher } from "../StringHasher";

export class IpHashStrategy implements ILoadBalancingStrategyService {
  public select(nodes: ApiNode[], req: IncomingMessage): ApiNode {
    const ip = ClientIpResolver.getClientIp(req);
    const index = StringHasher.hash(ip) % nodes.length;

    return nodes[index];
  }
}
