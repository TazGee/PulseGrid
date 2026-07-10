import { UserRole } from "../enums/UserRole";

export class User {
  constructor(
    public id: number        = 0,
    public username: string  = "",
    public name: string  = "",
    public email: string     = "",
    public role: UserRole    = UserRole.GAMER,
    public passwordHash: string = "",
    public profilePicture: string | null = null,
    public isActive: number  = 1,
  ) {}
}
