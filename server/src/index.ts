import "dotenv/config";
import app, { db, logger } from "./app";

const PORT = parseInt(process.env.PORT ?? "4000", 10);

async function start(): Promise<void> {
  await db.init();

  app.listen(PORT, () => {
    logger.info("Server", `Running at http://localhost:${PORT}/api/v1`);
  });
}

start().catch((err) => {
  const errorDetail =
    err instanceof Error ||
    typeof err === "object" ||
    typeof err === "string" ||
    typeof err === "number" ||
    typeof err === "boolean"
      ? err
      : null;

  logger.error("Server", "Fatal startup error", errorDetail);
});
