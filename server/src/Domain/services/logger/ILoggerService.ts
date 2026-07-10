export interface ILoggerService {
  info(context: string, message: string): void;
  warn(context: string, message: string): void;
  error(context: string, message: string, err?: Error | object | string | number | boolean | null | undefined): void;
  debug(context: string, message: string): void;
}
