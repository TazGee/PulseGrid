import { Request, Response, Router } from "express";
import { IGameService } from "../../Domain/services/games/IGameService";
import { IAuditService } from "../../Domain/services/audit/IAuditService";
import { CreateGameDto } from "../../Domain/DTOs/games/CreateGameDto";
import { UserRole } from "../../Domain/enums/UserRole";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";
import { authorize } from "../../Middlewares/authorization/AuthorizeMiddleware";
import { auditAction } from "../../Middlewares/audit/AuditMiddleware";
import { validateCreateGame } from "../validators/game/validateCreateGame";
import { validateUpdateGame } from "../validators/game/validateUpdateGame";
import { validateGameId } from "../validators/game/validateGameId";

export class GameController {
  private readonly router = Router();

  public constructor(
    private readonly gameService: IGameService,
    private readonly auditService: IAuditService,
  ) {
    this.router.get("/games", this.getAll.bind(this));
    this.router.get("/games/:id", this.getById.bind(this));

    this.router.post(
      "/games",
      authenticate,
      authorize(UserRole.ADMIN),
      auditAction(this.auditService, {
        action: "CREATE_GAME",
        entityType: "game",
        getDescription: (req) => `Admin created game ${req.body?.name ?? ""}`,
      }),
      this.create.bind(this),
    );

    this.router.put(
      "/games/:id",
      authenticate,
      authorize(UserRole.ADMIN),
      auditAction(this.auditService, {
        action: "UPDATE_GAME",
        entityType: "game",
        getEntityId: (req) => Number(req.params.id),
        getDescription: (req) => `Admin updated game with id ${req.params.id}`,
      }),
      this.update.bind(this),
    );

    this.router.delete(
      "/games/:id",
      authenticate,
      authorize(UserRole.ADMIN),
      auditAction(this.auditService, {
        action: "DELETE_GAME",
        entityType: "game",
        getEntityId: (req) => Number(req.params.id),
        getDescription: (req) => `Admin deleted game with id ${req.params.id}`,
      }),
      this.delete.bind(this),
    );
  }

  private getMaxPlayersFromBody(req: Request): number {
    const body = req.body as {
      maxPlayers?: number | string;
      maxPlayersPerTeam?: number | string;
    };

    return Number(body.maxPlayers ?? body.maxPlayersPerTeam);
  }

  private async getAll(req: Request, res: Response): Promise<void> {
    const games = await this.gameService.getAll();

    res.status(200).json({
      success: true,
      data: games,
    });
  }

  private async getById(req: Request, res: Response): Promise<void> {
    const validation = validateGameId(String(req.params.id));

    if (!validation.valid) {
      res.status(400).json({
        success: false,
        message: validation.message,
      });
      return;
    }

    const id = Number(String(req.params.id));
    const game = await this.gameService.getById(id);

    if (game.id === 0) {
      res.status(404).json({
        success: false,
        message: "Game not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: game,
    });
  }

  private async create(req: Request, res: Response): Promise<void> {
    const { name, genre, logo } = req.body as {
      name?: string;
      genre?: string;
      logo?: string | null;
    };

    const maxPlayers = this.getMaxPlayersFromBody(req);

    const validation = validateCreateGame(
      name ?? "",
      genre ?? "",
      logo,
      maxPlayers,
    );

    if (!validation.valid) {
      res.status(400).json({
        success: false,
        message: validation.message,
      });
      return;
    }

    const dto = new CreateGameDto(
      name!.trim(),
      logo?.trim() ? logo.trim() : null,
      genre!.trim(),
      maxPlayers,
    );

    const created = await this.gameService.create(dto);

    if (created.id === 0) {
      res.status(500).json({
        success: false,
        message: "Failed to create game",
      });
      return;
    }

    res.status(201).json({
      success: true,
      message: "Game created",
      data: created,
    });
  }

  private async update(req: Request, res: Response): Promise<void> {
    const idValidation = validateGameId(String(req.params.id));

    if (!idValidation.valid) {
      res.status(400).json({
        success: false,
        message: idValidation.message,
      });
      return;
    }

    const { name, genre, logo } = req.body as {
      name?: string;
      genre?: string;
      logo?: string | null;
    };

    const maxPlayers = this.getMaxPlayersFromBody(req);

    const bodyValidation = validateUpdateGame(
      name ?? "",
      genre ?? "",
      logo,
      maxPlayers,
    );

    if (!bodyValidation.valid) {
      res.status(400).json({
        success: false,
        message: bodyValidation.message,
      });
      return;
    }

    const id = Number(String(req.params.id));

    const dto = new CreateGameDto(
      name!.trim(),
      logo?.trim() ? logo.trim() : null,
      genre!.trim(),
      maxPlayers,
    );

    const ok = await this.gameService.update(id, dto);

    if (!ok) {
      res.status(404).json({
        success: false,
        message: "Game not found or update failed",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Game updated",
    });
  }

  private async delete(req: Request, res: Response): Promise<void> {
    const validation = validateGameId(String(req.params.id));

    if (!validation.valid) {
      res.status(400).json({
        success: false,
        message: validation.message,
      });
      return;
    }

    const id = Number(String(req.params.id));
    const ok = await this.gameService.delete(id);

    if (!ok) {
      res.status(400).json({
        success: false,
        message: "Game not found, delete failed, or game has active tournaments",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Game deleted",
    });
  }

  public getRouter(): Router {
    return this.router;
  }
}