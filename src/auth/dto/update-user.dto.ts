import { IsOptional, IsEmail, IsString, MinLength } from 'class-validator';

export class UpdateUserDto {
  @IsOptional()
  @IsEmail({}, { message: 'Email không hợp lệ' })
  email?: string;

  @IsOptional()
  @IsString({ message: 'Username phải là chuỗi' })
  username?: string;

  // Nếu chỉ muốn đổi mật khẩu trực tiếp (không cần oldPassword)
  @IsOptional()
  @IsString({ message: 'Mật khẩu phải là chuỗi' })
  @MinLength(6, { message: 'Mật khẩu phải ít nhất 6 ký tự' })
  matkhau?: string;

  // Trường hợp đổi mật khẩu có xác nhận mật khẩu cũ
  @IsOptional()
  @IsString({ message: 'Mật khẩu cũ phải là chuỗi' })
  oldPassword?: string;

  @IsOptional()
  @IsString({ message: 'Mật khẩu mới phải là chuỗi' })
  @MinLength(6, { message: 'Mật khẩu mới phải ít nhất 6 ký tự' })
  newPassword?: string;
}
