import { Request, Response, Router } from "express";
import jwt from "jsonwebtoken";
import { IAuthService } from "../../Domain/services/auth/IAuthService";
import { IAuditService } from "../../Domain/services/audit/IAuditService";
import { ValidationResult } from "../../Domain/types/ValidationResult";
import { validateLogin } from "../validators/auth/validateLogin";
import { validateRegister } from "../validators/auth/validateRegister";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";
import { auditAction } from "../../Middlewares/audit/AuditMiddleware";

export class AuthController {
  private readonly router = Router();

  public constructor(
    private readonly authService: IAuthService,
    private readonly auditService: IAuditService,
  ) {
    this.router.post("/auth/login", this.login.bind(this));
    this.router.post("/auth/register", this.register.bind(this));

    this.router.post(
      "/auth/logout",
      authenticate,
      auditAction(this.auditService, {
        action: "LOGOUT",
        entityType: "auth",
        getDescription: (req) => `User ${req.user?.username ?? ""} logged out`,
      }),
      this.logout.bind(this),
    );
  }

  private createToken(
    id: number,
    username: string,
    name: string,
    email: string,
    role: string,
  ): string {
    return jwt.sign(
      {
        id,
        username,
        name,
        email,
        role,
      },
      process.env.JWT_SECRET ?? "",
      { expiresIn: "24h" },
    );
  }

  private async login(req: Request, res: Response): Promise<void> {
    const { username, password } = req.body as {
      username?: string;
      password?: string;
    };

    const v: ValidationResult = validateLogin(username ?? "", password ?? "");

    if (!v.valid) {
      res.status(400).json({
        success: false,
        message: v.message,
      });
      return;
    }

    const result = await this.authService.login(username!, password!);

    if (result.id === 0) {
      res.status(401).json({
        success: false,
        message: "Invalid username or password",
      });
      return;
    }

    const token = this.createToken(
      result.id,
      result.username,
      result.name,
      result.email,
      result.role,
    );

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        token,
        user: result,
      },
    });
  }

  private async register(req: Request, res: Response): Promise<void> {
    const { username, name, email, password, profilePicture } = req.body as {
      username?: string;
      name?: string;
      email?: string;
      password?: string;
      profilePicture?: string | null;
    };

    const v: ValidationResult = validateRegister(
      username ?? "",
      name ?? "",
      email ?? "",
      password ?? "",
      profilePicture ?? null,
    );

    if (!v.valid) {
      res.status(400).json({
        success: false,
        message: v.message,
      });
      return;
    }

    const result = await this.authService.register(
      username!,
      name!.trim(),
      email!,
      password!,
      profilePicture ?? null,
    );

    if (result.id === 0) {
      res.status(409).json({
        success: false,
        message: "Username or email already taken",
      });
      return;
    }

    const token = this.createToken(
      result.id,
      result.username,
      result.name,
      result.email,
      result.role,
    );

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        token,
        user: result,
      },
    });
  }

  private logout(req: Request, res: Response): void {
    res.status(200).json({
      success: true,
      message: "Logout successful",
    });
  }

  public getRouter(): Router {
    return this.router;
  }
}