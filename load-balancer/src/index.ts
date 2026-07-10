import "dotenv/config";
import http from "http";
import app, { config, loadBalancerService, logger } from "./app";

void loadBalancerService.startHealthChecks().then((): void => {
  const server = http.createServer(app);

  server.listen(config.port, (): void => {
    logger.info("LoadBalancer", `Running on http://localhost:${config.port}`);
    logger.info("LoadBalancer", `Strategy: ${loadBalancerService.getStrategy()}`);
    logger.info("LoadBalancer", `Targets: ${config.apiTargets}`);
  });
});