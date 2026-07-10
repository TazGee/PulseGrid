export class ApiResponseDto<T> {
  public constructor(
    public success: boolean,
    public data?: T,
    public message?: string,
  ) {}
}
