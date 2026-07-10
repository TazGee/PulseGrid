import { UserRole } from "../../enums/UserRole";

export class AuthUserDto {
  constructor(
    public id: number = 0,
    public username: string = "",
    public name: string = "",
    public email: string = "",
    public role: UserRole = UserRole.VISITOR,
    public profilePicture: string | null = null,
  ) {}
}