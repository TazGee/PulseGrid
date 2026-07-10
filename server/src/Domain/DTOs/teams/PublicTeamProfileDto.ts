export class PublicTeamProfileMemberDto {
  constructor(
    public userId: number = 0,
    public username: string = "",
    public name: string = "",
    public role: "captain" | "member" = "member",
    public profilePicture: string | null = null,
  ) {}
}

export class PublicTeamProfileDto {
  constructor(
    public id: number = 0,
    public name: string = "",
    public tag: string = "",
    public logo: string | null = null,
    public description: string | null = null,
    public members: PublicTeamProfileMemberDto[] = [],
  ) {}
}
