import { PrismaService } from 'src/prisma/prisma.service';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bryct from 'bcrypt';
import { SignUpDto } from './dto/signUp.dto';
import { PayloadDto } from './dto/payload.dto';
import { Response } from 'express';
import * as bcrypt from 'bcrypt';
@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  // đăng kí
  async signUp(user: SignUpDto) {
    const user_check = await this.prisma.users.findFirst({
      where: { tendangnhap: user.tendangnhap },
    });

    if (user_check) {
      throw new UnauthorizedException('Tên Đăng Nhập Đã Tồn Tại');
    }
    const matkhau_hash = await bryct.hash(user.matkhau, 10);
    const newUser = await this.prisma.users.create({
      data: {
        username: user.username,
        email: user.email,
        tendangnhap: user.tendangnhap,
        matkhau: matkhau_hash,
      },
    });

    return newUser;
  }

  async validate(
    tendangnhap: string,
    matkhau: string,
  ): Promise<PayloadDto | null> {
    let user = await this.prisma.users.findFirst({
      where: { tendangnhap: tendangnhap },
    });

    if (!user) {
      throw new UnauthorizedException('Tên Đăng Nhập Không Tồn Tại');
    }
    const checkMatKhau = await bryct.compare(matkhau, user.matkhau);

    if (!checkMatKhau) {
      throw new UnauthorizedException('Mật Khẩu Không Chính Xác');
    }

    return {
      user_id: user.user_id,
      email: user.email,
      role: user.role!,
    };
  }

  // đăng nhập
  async signIn(payload: PayloadDto) {
    const acc_token = await this.jwt.sign(payload, {
      secret: process.env.ACC_TOKEN!,
      expiresIn: '15m',
    });

    const ref_token = await this.jwt.sign(payload, {
      secret: process.env.REF_TOKEN!,
      expiresIn: '7d',
    });

    return {
      acc_token: acc_token,
      ref_token: ref_token,
    };
  }

  async refToken(ref_token: string) {
    try {
      // Xác thực refresh token
      const payload = await this.jwt.verifyAsync<PayloadDto>(ref_token, {
        secret: process.env.REF_TOKEN!,
      });

      // Nếu hợp lệ, tạo lại access token mới
      const newAccessToken = await this.jwt.signAsync(payload, {
        secret: process.env.ACC_TOKEN!,
        expiresIn: '15m', // access token ngắn hạn
      });

      return {
        access_token: newAccessToken,
      };
    } catch (error) {
      throw new UnauthorizedException(
        'Refresh token không hợp lệ hoặc đã hết hạn',
      );
    }
  }

  async profile(id: number) {
    const user = await this.prisma.users.findFirst({
      where: { user_id: id },
    });

    if (user?.status === 'active') {
      return user;
    }
  }
}
