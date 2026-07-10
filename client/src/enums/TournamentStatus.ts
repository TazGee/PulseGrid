export const TournamentStatus = {
  DRAFT: "draft",
  REGISTRATION_OPEN: "registration_open",
  REGISTRATION_CLOSED: "registration_closed",
  IN_PROGRESS: "in_progress",
  COMPLETED: "completed",
  CANCELLED: "cancelled",
}

export type TournamentStatus = (typeof TournamentStatus)[keyof typeof TournamentStatus];