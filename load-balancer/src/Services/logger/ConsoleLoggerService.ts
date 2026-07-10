import { ILoggerService } from "../../Domain/services/logger/ILoggerService";

export class ConsoleLoggerService implements ILoggerService {
  public info(source: string, message: string): void {
    console.log(`[${source}] ${message}`);
  }

  public error(source: string, message: string, details?: string): void {
    if (details) {
      console.error(`[${source}] ${message}`, details);
      return;
    }

    console.error(`[${source}] ${message}`);
  }
}