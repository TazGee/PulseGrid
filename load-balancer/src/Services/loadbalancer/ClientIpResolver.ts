import { IncomingMessage } from "http";

export class ClientIpResolver {
  public static getClientIp(req: IncomingMessage): string {
    const forwardedFor = req.headers["x-forwarded-for"];

    if (Array.isArray(forwardedFor) && forwardedFor.length > 0) {
      return forwardedFor[0].split(",")[0].trim();
    }

    if (typeof forwardedFor === "string" && forwardedFor.trim().length > 0) {
      return forwardedFor.split(",")[0].trim();
    }

    return req.socket.remoteAddress ?? "0.0.0.0";
  }
}
