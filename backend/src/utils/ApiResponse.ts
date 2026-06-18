export class ApiResponse<T> {
  public readonly success: boolean = true;
  public readonly data: T;
  public readonly message?: string;
  public readonly pagination?: any;

  constructor(data: T, message?: string, pagination?: any) {
    this.data = data;
    this.message = message;
    this.pagination = pagination;
  }
}
