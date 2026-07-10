import { Request, Response, Router } from "express";
import { IUserService } from "../../Domain/services/users/IUserService";
import { IAuditService } from "../../Domain/services/audit/IAuditService";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";
import { authorize } from "../../Middlewares/authorization/AuthorizeMiddleware";
import { auditAction } from "../../Middlewares/audit/AuditMiddleware";
import { UserRole } from "../../Domain/enums/UserRole";
import { UpdateUserDto } from "../../Domain/DTOs/users/UpdateUserDto";
import { validateUpdateUser } from "../validators/user/validateUpdateUser";

import jwt from "jsonwebtoken";

export class UserController {
  private readonly router = Router();

  public constructor(
    private readonly userService: IUserService,
    private readonly auditService: IAuditService,
  ) {
    this.router.get(
      "/users/all",
      authenticate,
      authorize(UserRole.ADMIN),
      this.getAll.bind(this),
    );

    this.router.get(
      "/users",
      authenticate,
      authorize(UserRole.ADMIN),
      this.getAll.bind(this),
    );

    this.router.get(
      "/users/:id",
      this.getPublicProfile.bind(this),
    );

    this.router.put(
      "/users/:id/role",
      authenticate,
      authorize(UserRole.ADMIN),
      auditAction(this.auditService, {
        action: "UPDATE_USER_ROLE",
        entityType: "user",
        getEntityId: (req) => Number(req.params.id),
        getDescription: (req) =>
          `Admin changed role for user ${req.params.id} to ${req.body?.role ?? ""}`,
      }),
      this.updateRole.bind(this),
    );

    this.router.put(
      "/users/profile",
      authenticate,
      auditAction(this.auditService, {
        action: "UPDATE_PROFILE",
        entityType: "user",
        getEntityId: (req) => req.user?.id ?? 0,
        getDescription: () => "User updated profile",
      }),
      this.updateProfile.bind(this),
    );

    this.router.patch(
      "/users/:id/deactivate",
      authenticate,
      authorize(UserRole.ADMIN),
      auditAction(this.auditService, {
        action: "DEACTIVATE_USER",
        entityType: "user",
        getEntityId: (req) => Number(req.params.id),
        getDescription: (req) => `Admin deactivated user with id ${req.params.id}`,
      }),
      this.deactivate.bind(this),
    );
  }

  private parseId(value: Error | object | string | number | boolean | null | undefined): number {
    const id = Number(value);
    return Number.isInteger(id) && id > 0 ? id : 0;
  }

  private async getAll(req: Request, res: Response): Promise<void> {
    const users = await this.userService.getAll();

    res.status(200).json({
      success: true,
      data: users,
    });
  }

  private async getPublicProfile(req: Request, res: Response): Promise<void> {
    const id = this.parseId(req.params.id);

    if (!id) {
      res.status(400).json({
        success: false,
        message: "Invalid id",
      });
      return;
    }

    const user = await this.userService.getPublicProfile(id);

    if (user.id === 0) {
      res.status(404).json({
        success: false,
        message: "User not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  }

  private async updateRole(req: Request, res: Response): Promise<void> {
    const id = this.parseId(req.params.id);

    if (!id) {
      res.status(400).json({
        success: false,
        message: "Invalid id",
      });
      return;
    }

    const body = (req.body ?? {}) as { role?: string };
    const role = body.role ?? "";

    if (!Object.values(UserRole).includes(role as UserRole)) {
      res.status(400).json({
        success: false,
        message: "Role nije validan",
      });
      return;
    }

    const ok = await this.userService.updateRole(id, role as UserRole);

    if (!ok) {
      res.status(404).json({
        success: false,
        message: "User not found or role update failed",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "User role updated",
    });
  }

  private async updateProfile(req: Request, res: Response): Promise<void> {
    const authUser = req.user;

    if (!authUser?.id) {
      res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
      return;
    }

    const body = req.body as UpdateUserDto;

    const validation = validateUpdateUser(
      body.username ?? "",
      body.name ?? "",
      body.email ?? "",
      body.profilePicture ?? null,
    );

    if (!validation.valid) {
      res.status(400).json({
        success: false,
        message: validation.message,
      });
      return;
    }

    const ok = await this.userService.updateProfile(authUser.id, body);

    if (!ok) {
      res.status(400).json({
        success: false,
        message: "Neuspesna izmena profila. Korisnicko ime ili email su mozda zauzeti.",
      });
      return;
    }

    const updatedUser = await this.userService.getById(authUser.id);

    if (updatedUser.id === 0) {
      res.status(404).json({
        success: false,
        message: "Korisnik nije pronadjen nakon izmene profila",
      });
      return;
    }

    const newToken = jwt.sign(
      {
        id: updatedUser.id,
        username: updatedUser.username,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
      },
      process.env.JWT_SECRET ?? "",
      { expiresIn: "24h" },
    );

    res.status(200).json({
      success: true,
      message: "Profil je uspesno izmenjen",
      data: {
        token: newToken,
        user: updatedUser,
      },
    });
  }

  private async deactivate(req: Request, res: Response): Promise<void> {
    const id = this.parseId(req.params.id);

    if (!id) {
      res.status(400).json({
        success: false,
        message: "Invalid id",
      });
      return;
    }

    const ok = await this.userService.deactivate(id);

    res.status(ok ? 200 : 500).json({
      success: ok,
      message: ok ? "User deactivated" : "Failed to deactivate user",
    });
  }

  public getRouter(): Router {
    return this.router;
  }
}