import { LoadBalancingStrategy } from "../../../Domain/enums/LoadBalancingStrategy";
import { ILoadBalancingStrategyService } from "../../../Domain/services/loadbalancer/ILoadBalancingStrategyService";
import { IpHashStrategy } from "./IpHashStrategy";
import { LeastConnectionsStrategy } from "./LeastConnectionsStrategy";
import { RoundRobinStrategy } from "./RoundRobinStrategy";
import { WeightedRoundRobinStrategy } from "./WeightedRoundRobinStrategy";

export class StrategyFactory {
  public static create(
    strategy: LoadBalancingStrategy,
  ): ILoadBalancingStrategyService {
    switch (strategy) {
      case LoadBalancingStrategy.WEIGHTED_ROUND_ROBIN:
        return new WeightedRoundRobinStrategy();

      case LoadBalancingStrategy.LEAST_CONNECTIONS:
        return new LeastConnectionsStrategy();

      case LoadBalancingStrategy.IP_HASH:
        return new IpHashStrategy();

      case LoadBalancingStrategy.ROUND_ROBIN:
      default:
        return new RoundRobinStrategy();
    }
  }
}
