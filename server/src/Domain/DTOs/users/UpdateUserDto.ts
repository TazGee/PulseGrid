export class UpdateUserDto {
  public constructor(
    public username: string,
    public name: string,
    public email: string,
    public profilePicture: string | null = null,
  ) {}
}