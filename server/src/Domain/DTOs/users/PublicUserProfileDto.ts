export class PublicUserProfileDto {
  public constructor(
    public id: number = 0,
    public username: string = "",
    public name: string = "",
    public profilePicture: string | null = null,
  ) {}
}