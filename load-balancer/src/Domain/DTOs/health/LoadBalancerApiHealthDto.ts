import { LoadBalancingStrategy } from "../../enums/LoadBalancingStrategy";
import { ApiNodeHealthDto } from "./ApiNodeHealthDto";

export class LoadBalancerApiHealthDto {
  public constructor(
    public strategy: LoadBalancingStrategy,
    public nodes: ApiNodeHealthDto[],
    public checkedAt: Date,
  ) {}
}
