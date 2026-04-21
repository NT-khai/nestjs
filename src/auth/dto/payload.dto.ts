import { Expose } from 'class-transformer';

export class PayloadDto {
  @Expose()
  user_id!: number;

  @Expose()
  role!: 'user' | 'admin';

  @Expose()
  email!: string;
}
