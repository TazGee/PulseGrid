import { Request, Response, Router } from "express";
import { IAuditService } from "../../Domain/services/audit/IAuditService";
import { IUserWatchlistService } from "../../Domain/services/userwatchlists/IUserWatchlistService";
import { UserRole } from "../../Domain/enums/UserRole";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";
import { authorize } from "../../Middlewares/authorization/AuthorizeMiddleware";
import { auditAction } from "../../Middlewares/audit/AuditMiddleware";

export class UserWatchlistController {
  private readonly router = Router();

  public constructor(
    private readonly watchlistService: IUserWatchlistService,
    private readonly auditService: IAuditService,
  ) {
    this.router.get(
      "/users/me/watchlist",
      authenticate,
      authorize(UserRole.GAMER, UserRole.ADMIN),
      this.getMyWatchlist.bind(this),
    );

    this.router.get(
      "/users/me/watchlist/results",
      authenticate,
      authorize(UserRole.GAMER, UserRole.ADMIN),
      this.getMyWatchlistResults.bind(this),
    );

    this.router.get(
      "/tournaments/:id/watch",
      authenticate,
      authorize(UserRole.GAMER, UserRole.ADMIN),
      this.isWatching.bind(this),
    );

    this.router.post(
      "/tournaments/:id/watch",
      authenticate,
      authorize(UserRole.GAMER, UserRole.ADMIN),
      auditAction(this.auditService, {
        action: "WATCH_TOURNAMENT",
        entityType: "user_watchlist",
        getEntityId: (req) => Number(req.params.id),
        getDescription: (req) => `User started watching tournament ${req.params.id}`,
      }),
      this.watchTournament.bind(this),
    );

    this.router.delete(
      "/tournaments/:id/watch",
      authenticate,
      authorize(UserRole.GAMER, UserRole.ADMIN),
      auditAction(this.auditService, {
        action: "UNWATCH_TOURNAMENT",
        entityType: "user_watchlist",
        getEntityId: (req) => Number(req.params.id),
        getDescription: (req) => `User stopped watching tournament ${req.params.id}`,
      }),
      this.unwatchTournament.bind(this),
    );
  }

  private parseId(value: Error | object | string | number | boolean | null | undefined): number {
    const id = Number(value);
    return Number.isInteger(id) && id > 0 ? id : 0;
  }

  private parseLimit(value: Error | object | string | number | boolean | null | undefined): number {
    const limit = Number(value);
    return Number.isInteger(limit) && limit > 0 ? Math.min(limit, 100) : 20;
  }

  private async getMyWatchlist(req: Request, res: Response): Promise<void> {
    const watchlist = await this.watchlistService.getMyWatchlist(req.user!.id);

    res.status(200).json({
      success: true,
      data: watchlist,
    });
  }

  private async getMyWatchlistResults(req: Request, res: Response): Promise<void> {
    const limit = this.parseLimit(req.query.limit);
    const results = await this.watchlistService.getMyWatchlistResults(
      req.user!.id,
      limit,
    );

    res.status(200).json({
      success: true,
      data: results,
    });
  }

  private async isWatching(req: Request, res: Response): Promise<void> {
    const tournamentId = this.parseId(req.params.id);

    if (!tournamentId) {
      res.status(400).json({
        success: false,
        message: "Tournament id nije validan",
      });
      return;
    }

    const watching = await this.watchlistService.isWatching(
      req.user!.id,
      tournamentId,
    );

    res.status(200).json({
      success: true,
      data: { watching },
    });
  }

  private async watchTournament(req: Request, res: Response): Promise<void> {
    const tournamentId = this.parseId(req.params.id);

    if (!tournamentId) {
      res.status(400).json({
        success: false,
        message: "Tournament id nije validan",
      });
      return;
    }

    const ok = await this.watchlistService.watchTournament(
      req.user!.id,
      tournamentId,
    );

    if (!ok) {
      res.status(400).json({
        success: false,
        message:
          "Tournament nije dodat u watchlist. Proveri da li turnir postoji, da li je aktivan ili ga već pratiš.",
      });
      return;
    }

    res.status(201).json({
      success: true,
      message: "Tournament added to watchlist",
    });
  }

  private async unwatchTournament(req: Request, res: Response): Promise<void> {
    const tournamentId = this.parseId(req.params.id);

    if (!tournamentId) {
      res.status(400).json({
        success: false,
        message: "Tournament id nije validan",
      });
      return;
    }

    const ok = await this.watchlistService.unwatchTournament(
      req.user!.id,
      tournamentId,
    );

    if (!ok) {
      res.status(400).json({
        success: false,
        message:
          "Tournament nije uklonjen iz watchlist-a. Proveri da li ga korisnik već prati.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Tournament removed from watchlist",
    });
  }

  public getRouter(): Router {
    return this.router;
  }
}