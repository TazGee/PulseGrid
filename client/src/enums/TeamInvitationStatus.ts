export const TeamInvitationStatus = {
    PENDING: "pending",
    ACCEPTED: "accepted",
    DECLINED: "declined"
} as const;

export type TeamInvitationStatus = (typeof TeamInvitationStatus)[keyof typeof TeamInvitationStatus];