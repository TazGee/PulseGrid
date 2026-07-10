import "dotenv/config";

import { IncomingMessage, ServerResponse } from "http";
import { ApiNodeRepository } from "./Database/repositories/loadbalancer/ApiNodeRepository";
import { HealthCheckService } from "./Services/health/HealthCheckService";
import { ApiNodeFactory } from "./Services/loadbalancer/ApiNodeFactory";
import { LoadBalancerConfigService } from "./Services/loadbalancer/LoadBalancerConfigService";
import { LoadBalancerService } from "./Services/loadbalancer/LoadBalancerService";
import { StrategyFactory } from "./Services/loadbalancer/strategies/StrategyFactory";
import { ConsoleLoggerService } from "./Services/logger/ConsoleLoggerService";
import { LoadBalancerController } from "./WebAPI/controllers/LoadBalancerController";

export const logger = new ConsoleLoggerService();

const configService = new LoadBalancerConfigService();
export const config = configService.getConfig();

const apiNodeFactory = new ApiNodeFactory();
const apiNodes = apiNodeFactory.createFromTargets(config.apiTargets);
const apiNodeRepo = new ApiNodeRepository(apiNodes);

const healthCheckService = new HealthCheckService(config);
const strategyService = StrategyFactory.create(config.strategy);
export const loadBalancerService = new LoadBalancerService(
  apiNodeRepo,
  healthCheckService,
  strategyService,
  config,
);

const loadBalancerController = new LoadBalancerController(
  loadBalancerService,
  config,
);

const app = (req: IncomingMessage, res: ServerResponse): void => {
  loadBalancerController.handleRequest(req, res);
};

export default app;
