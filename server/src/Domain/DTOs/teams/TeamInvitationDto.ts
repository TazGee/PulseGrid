import { TeamInvitationStatus } from "../../enums/TeamInvitationStatus";

export class TeamInvitationDto {
  public constructor(
    public invitationId: number = 0,
    public teamId: number = 0,
    public teamName: string = "",
    public teamTag: string = "",
    public teamLogo: string | null = null,
    public invitedUserId: number = 0,
    public invitedByUserId: number = 0,
    public status: TeamInvitationStatus = TeamInvitationStatus.PENDING,
    public createdAt: Date = new Date(),
    public respondedAt: Date | null = null,
  ) {}
}
