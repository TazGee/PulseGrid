export const RegistrationStatus = {
  PENDING: "pending",
  CONFIRMED: "confirmed",
  DISQUALIFIED: "disqualified",
}

export type RegistrationStatus = (typeof RegistrationStatus)[keyof typeof RegistrationStatus];