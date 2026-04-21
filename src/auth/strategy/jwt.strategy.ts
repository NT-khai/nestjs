import { Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';
import { type Request } from 'express';
import { PayloadDto } from '../dto/payload.dto';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: (req: Request) => {
        if (req && req.cookies) {
          return req.cookies.acc_token;
        } else {
          return null;
        }
      },
      secretOrKey: process.env.ACC_TOKEN!,
      ignoreExpiration: false,
    });
  }

  validate(payload: PayloadDto): PayloadDto {
    return {
      user_id: payload.user_id,
      role: payload.role,
      email: payload.email,
    };
  }
}
