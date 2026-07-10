export const UserRole = {
  VISITOR: "visitor",
  ADMIN: "admin",
  GAMER: "gamer",
}

export type UserRole = (typeof UserRole)[keyof typeof UserRole];
