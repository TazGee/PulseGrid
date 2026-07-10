import { TeamInvitationStatus } from "../enums/TeamInvitationStatus";

export class TeamInvitation {
  public constructor(
    public id: number = 0,
    public teamId: number = 0,
    public invitedUserId: number = 0,
    public invitedByUserId: number = 0,
    public status: TeamInvitationStatus = TeamInvitationStatus.PENDING,
    public createdAt: Date = new Date(),
    public respondedAt: Date | null = null,
  ) {}
}