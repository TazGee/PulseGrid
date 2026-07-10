import type { TeamInvitationStatus } from "../../../enums/TeamInvitationStatus";

export type TeamInvitationDto = {
    invitationId: number;
    teamId: number;
    teamName: string;
    teamTag: string;
    teamLogo: string | null;
    invitedUserId: number;
    invitedByUserId: number;
    status: TeamInvitationStatus;
    createdAt: Date;
    respondedAt: Date | null;
};
