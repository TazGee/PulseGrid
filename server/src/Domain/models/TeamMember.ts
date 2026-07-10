export class TeamMember {
  constructor(
    public teamId: number = 0,
    public userId: number = 0,
    public username: string = "",
    public name: string = "",
    public role: "captain" | "member" = "member",
    public joinedAt: Date | null = null,
    public profilePicture: string | null = null,
  ) {}
}
