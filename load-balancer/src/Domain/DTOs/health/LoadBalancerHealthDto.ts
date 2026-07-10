import { LoadBalancingStrategy } from "../../enums/LoadBalancingStrategy";

export class LoadBalancerHealthDto {
  public constructor(
    public strategy: LoadBalancingStrategy,
    public checkedAt: Date,
  ) {}
}
