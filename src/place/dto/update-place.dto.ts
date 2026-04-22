import { IsOptional, IsString, MaxLength, IsInt } from 'class-validator';

export class UpdatePlaceDto {
  @IsString()
  @IsOptional()
  @MaxLength(100)
  name_place?: string;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  address?: string;

  @IsInt()
  @IsOptional()
  category_id!: number;

  @IsString()
  @IsOptional()
  description?: string;
}
