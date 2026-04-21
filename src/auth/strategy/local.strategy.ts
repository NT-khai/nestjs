import { Strategy } from 'passport-local';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PayloadDto } from '../dto/payload.dto';
import { AuthService } from '../auth.service';

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly authService: AuthService) {
    super({
      usernameField: 'tendangnhap',
      passwordField: 'matkhau',
    });
  }

  async validate(tendangnhap: string, matkhau: string): Promise<PayloadDto> {
    const user = await this.authService.validate(tendangnhap, matkhau);
    if (!user) throw new UnauthorizedException();

    return {
      user_id: user.user_id,
      email: user.email,
      role: user.role,
    };
  }
}
