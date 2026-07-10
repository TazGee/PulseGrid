export interface ILoggerService {
  info(source: string, message: string): void;
  error(source: string, message: string, details?: string): void;
}