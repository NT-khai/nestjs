export class ResponseDto<T> {
  status!: number; // HTTP status code hoặc custom status
  message!: string; // Thông điệp trả về
  data!: T; // Dữ liệu generic
}
