import { Request, Response, Router } from "express";
import { ITeamService } from "../../Domain/services/teams/ITeamService";
import { CreateTeamDto } from "../../Domain/DTOs/teams/CreateTeamDto";
import { UpdateTeamDto } from "../../Domain/DTOs/teams/UpdateTeamDto";
import { UserRole } from "../../Domain/enums/UserRole";
import { TeamInvitationStatus } from "../../Domain/enums/TeamInvitationStatus";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";
import { authorize } from "../../Middlewares/authorization/AuthorizeMiddleware";
import { validateTeam } from "../validators/team/validateTeam";

export class TeamController {
  private readonly router = Router();

  public constructor(private readonly teamService: ITeamService) {
    this.router.get(
      "/teams",
      authenticate,
      authorize(UserRole.GAMER, UserRole.ADMIN),
      this.getMyTeams.bind(this),
    );

    this.router.get(
      "/teams/invitations",
      authenticate,
      authorize(UserRole.GAMER, UserRole.ADMIN),
      this.getMyInvitations.bind(this),
    );

    this.router.get(
      "/teams/:id/public",
      this.getPublicProfile.bind(this),
    );

    this.router.get("/teams/:id", this.getById.bind(this));

    this.router.post(
      "/teams",
      authenticate,
      authorize(UserRole.GAMER, UserRole.ADMIN),
      this.create.bind(this),
    );

    this.router.put(
      "/teams/:id",
      authenticate,
      authorize(UserRole.GAMER, UserRole.ADMIN),
      this.update.bind(this),
    );

    this.router.delete(
      "/teams/:id",
      authenticate,
      authorize(UserRole.GAMER, UserRole.ADMIN),
      this.delete.bind(this),
    );

    this.router.post(
      "/teams/:id/invite",
      authenticate,
      authorize(UserRole.GAMER, UserRole.ADMIN),
      this.sendInvitation.bind(this),
    );

    this.router.post(
      "/teams/:id/invite/respond",
      authenticate,
      authorize(UserRole.GAMER, UserRole.ADMIN),
      this.respondInvitation.bind(this),
    );

    this.router.post(
      "/teams/:id/members",
      authenticate,
      authorize(UserRole.GAMER, UserRole.ADMIN),
      this.addMember.bind(this),
    );

    this.router.post(
      "/teams/:id/leave",
      authenticate,
      authorize(UserRole.GAMER, UserRole.ADMIN),
      this.leaveTeam.bind(this),
    );

    this.router.delete(
      "/teams/:id/members/:userId",
      authenticate,
      authorize(UserRole.GAMER, UserRole.ADMIN),
      this.removeMember.bind(this),
    );

    this.router.patch(
      "/teams/:id/members/:userId/role",
      authenticate,
      authorize(UserRole.GAMER, UserRole.ADMIN),
      this.transferCaptain.bind(this),
    );

    this.router.patch(
      "/teams/:id/captain",
      authenticate,
      authorize(UserRole.GAMER, UserRole.ADMIN),
      this.transferCaptain.bind(this),
    );
  }

  private parseId(value: Error | object | string | number | boolean | null | undefined): number {
    const id = Number(value);
    return Number.isInteger(id) && id > 0 ? id : 0;
  }

  private isAdmin(req: Request): boolean {
    return req.user?.role === UserRole.ADMIN;
  }

  private async getMyTeams(req: Request, res: Response): Promise<void> {
    const teams = await this.teamService.getMyTeams(req.user!.id);

    res.status(200).json({
      success: true,
      data: teams,
    });
  }

  private async getMyInvitations(req: Request, res: Response): Promise<void> {
    const invitations = await this.teamService.getMyInvitations(req.user!.id);

    res.status(200).json({
      success: true,
      data: invitations,
    });
  }

  private async getById(req: Request, res: Response): Promise<void> {
    const id = this.parseId(req.params.id);

    if (!id) {
      res.status(400).json({ success: false, message: "Invalid team id" });
      return;
    }

    const team = await this.teamService.getById(id);

    if (team.id === 0) {
      res.status(404).json({ success: false, message: "Team not found" });
      return;
    }

    res.status(200).json({
      success: true,
      data: team,
    });
  }

  private async create(req: Request, res: Response): Promise<void> {
    const body = (req.body ?? {}) as {
      name?: string;
      tag?: string;
      logo?: string | null;
      description?: string | null;
    };

    const validation = validateTeam(body.name ?? "", body.tag ?? "", body.logo);

    if (!validation.valid) {
      res.status(400).json({ success: false, message: validation.message });
      return;
    }

    const dto = new CreateTeamDto(
      body.name!.trim(),
      body.tag!.trim().toUpperCase(),
      body.logo?.trim() ? body.logo.trim() : null,
      body.description?.trim() ? body.description.trim() : null,
    );

    const created = await this.teamService.create(dto, req.user!.id);

    if (created.id === 0) {
      res.status(500).json({
        success: false,
        message: "Failed to create team. Name or tag may already exist.",
      });
      return;
    }

    res.status(201).json({
      success: true,
      message: "Team created",
      data: created,
    });
  }

  private async update(req: Request, res: Response): Promise<void> {
    const id = this.parseId(req.params.id);

    if (!id) {
      res.status(400).json({ success: false, message: "Invalid team id" });
      return;
    }

    const body = (req.body ?? {}) as {
      name?: string;
      tag?: string;
      logo?: string | null;
      description?: string | null;
    };

    const validation = validateTeam(body.name ?? "", body.tag ?? "", body.logo);

    if (!validation.valid) {
      res.status(400).json({ success: false, message: validation.message });
      return;
    }

    const dto = new UpdateTeamDto(
      body.name!.trim(),
      body.tag!.trim().toUpperCase(),
      body.logo?.trim() ? body.logo.trim() : null,
      body.description?.trim() ? body.description.trim() : null,
    );

    const ok = await this.teamService.update(
      id,
      dto,
      req.user!.id,
      this.isAdmin(req),
    );

    if (!ok) {
      res.status(400).json({
        success: false,
        message: "Team not found, forbidden, or update failed",
      });
      return;
    }

    res.status(200).json({ success: true, message: "Team updated" });
  }

  private async delete(req: Request, res: Response): Promise<void> {
    const id = this.parseId(req.params.id);

    if (!id) {
      res.status(400).json({ success: false, message: "Invalid team id" });
      return;
    }

    const ok = await this.teamService.delete(
      id,
      req.user!.id,
      this.isAdmin(req),
    );

    if (!ok) {
      res.status(400).json({
        success: false,
        message: "Team not found, forbidden, or delete failed",
      });
      return;
    }

    res.status(200).json({ success: true, message: "Team deleted" });
  }

  private async sendInvitation(req: Request, res: Response): Promise<void> {
    const teamId = this.parseId(req.params.id);

    if (!teamId) {
      res.status(400).json({
        success: false,
        message: "Invalid team id",
      });
      return;
    }

    const body = (req.body ?? {}) as {
      userId?: number | string;
      username?: string;
    };

    const invitedUserId =
      body.userId === undefined ? 0 : this.parseId(body.userId);

    const invitedUsername = body.username?.trim()
      ? body.username.trim()
      : "";

    if (!invitedUserId && !invitedUsername) {
      res.status(400).json({
        success: false,
        message: "Send userId or username of invited player",
      });
      return;
    }

    const invitation = await this.teamService.sendInvitation(
      teamId,
      invitedUserId,
      invitedUsername,
      req.user!.id,
    );

    if (invitation.invitationId === 0) {
      res.status(400).json({
        success: false,
        message:
          "Invitation not sent. User may not exist, may already be member, may already have pending invitation, or you are not team captain.",
      });
      return;
    }

    res.status(201).json({
      success: true,
      message: "Team invitation sent",
      data: invitation,
    });
  }

  private async respondInvitation(req: Request, res: Response): Promise<void> {
    const teamId = this.parseId(req.params.id);

    if (!teamId) {
      res.status(400).json({
        success: false,
        message: "Invalid team id",
      });
      return;
    }

    const body = (req.body ?? {}) as {
      response?: string;
    };

    const response = body.response?.trim().toLowerCase();

    if (
      response !== TeamInvitationStatus.ACCEPTED &&
      response !== TeamInvitationStatus.REJECTED
    ) {
      res.status(400).json({
        success: false,
        message: "Response must be accepted or rejected",
      });
      return;
    }
    
    const responseStatus =
      response === TeamInvitationStatus.ACCEPTED
        ? TeamInvitationStatus.ACCEPTED
        : TeamInvitationStatus.REJECTED;

    const ok = await this.teamService.respondInvitation(
      teamId,
      responseStatus,
      req.user!.id,
    );

    if (!ok) {
      res.status(400).json({
        success: false,
        message:
          "Invitation response failed. You may not have a pending invitation for this team.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message:
        responseStatus === TeamInvitationStatus.ACCEPTED
          ? "Invitation accepted"
          : "Invitation rejected",
    });
  }

  private async addMember(req: Request, res: Response): Promise<void> {
    const teamId = this.parseId(req.params.id);

    if (!teamId) {
      res.status(400).json({ success: false, message: "Invalid team id" });
      return;
    }

    const body = (req.body ?? {}) as { userId?: number | string };
    const userId = this.parseId(String(body.userId ?? ""));

    if (!userId) {
      res.status(400).json({ success: false, message: "Invalid user id" });
      return;
    }

    const ok = await this.teamService.addMember(
      teamId,
      userId,
      req.user!.id,
      this.isAdmin(req),
    );

    if (!ok) {
      res.status(400).json({
        success: false,
        message:
          "Member not added. User may not exist, may already be member, or action is forbidden.",
      });
      return;
    }

    res.status(201).json({ success: true, message: "Member added" });
  }

  private async removeMember(req: Request, res: Response): Promise<void> {
    const teamId = this.parseId(req.params.id);
    const userId = this.parseId(req.params.userId);

    if (!teamId || !userId) {
      res.status(400).json({
        success: false,
        message: "Invalid team id or user id",
      });
      return;
    }

    const ok = await this.teamService.removeMember(
      teamId,
      userId,
      req.user!.id,
      this.isAdmin(req),
    );

    if (!ok) {
      res.status(400).json({
        success: false,
        message: "Member not removed. You cannot remove captain directly.",
      });
      return;
    }

    res.status(200).json({ success: true, message: "Member removed" });
  }

  private async transferCaptain(req: Request, res: Response): Promise<void> {
    const teamId = this.parseId(req.params.id);

    if (!teamId) {
      res.status(400).json({ success: false, message: "Invalid team id" });
      return;
    }

    const body = (req.body ?? {}) as { newCaptainId?: number | string };
    const newCaptainId = this.parseId(
      req.params.userId ?? String(body.newCaptainId ?? ""),
    );

    if (!newCaptainId) {
      res.status(400).json({
        success: false,
        message: "Invalid new captain id",
      });
      return;
    }

    const ok = await this.teamService.transferCaptain(
      teamId,
      newCaptainId,
      req.user!.id,
      this.isAdmin(req),
    );

    if (!ok) {
      res.status(400).json({
        success: false,
        message: "Captain not changed. New captain must already be a team member.",
      });
      return;
    }

    res.status(200).json({ success: true, message: "Captain changed" });
  }

  private async getPublicProfile(req: Request, res: Response): Promise<void> {
    const id = this.parseId(req.params.id);

    if (!id) {
      res.status(400).json({
        success: false,
        message: "Invalid team id",
      });

      return;
    }

    const team = await this.teamService.getPublicProfile(id);

    if (team.id === 0) {
      res.status(404).json({
        success: false,
        message: "Team not found",
      });

      return;
    }

    res.status(200).json({
      success: true,
      data: team,
    });
  }

  private async leaveTeam(req: Request, res: Response): Promise<void> {
    const teamId = this.parseId(req.params.id);

    if (!teamId) {
      res.status(400).json({
        success: false,
        message: "Invalid team id",
      });

      return;
    }

    const ok = await this.teamService.removeMember(
      teamId,
      req.user!.id,
      req.user!.id,
      this.isAdmin(req),
    );

    if (!ok) {
      res.status(400).json({
        success: false,
        message: "Failed to leave team",
      });

      return;
    }

    res.status(200).json({
      success: true,
      message: "Successfully left the team",
    });
  }

  public getRouter(): Router {
    return this.router;
  }
}