export const MatchStatus = {
  SCHEDULED: "scheduled",
  ONGOING: "ongoing",
  COMPLETED: "completed",
}

export type MatchStatus = (typeof MatchStatus)[keyof typeof MatchStatus];