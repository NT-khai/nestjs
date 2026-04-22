import { PrismaService } from 'src/prisma/prisma.service';
import {
  Injectable,
  UnauthorizedException,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bryct from 'bcrypt';
import { SignUpDto } from './dto/signUp.dto';
import { PayloadDto } from './dto/payload.dto';
import { Response } from 'express';
import * as bcrypt from 'bcrypt';
import { UpdateUserDto } from './dto/update-user.dto';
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
    if (user?.status === 'inactive') {
      throw new UnauthorizedException('Nguoi Dung Ngung Hoat Dong');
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

  async update(user_id: number, body: UpdateUserDto) {
    const user = await this.prisma.users.findFirst({ where: { user_id } });
    if (!user) throw new NotFoundException('User không tồn tại');

    // Nếu có yêu cầu đổi mật khẩu
    if (body.oldPassword && body.newPassword) {
      const isMatch = await bcrypt.compare(body.oldPassword, user.matkhau);
      if (!isMatch) throw new UnauthorizedException('Mật khẩu cũ không đúng');

      body.matkhau = await bcrypt.hash(body.newPassword, 10);
      delete body.oldPassword;
      delete body.newPassword;
    }

    return this.prisma.users.update({
      where: { user_id },
      data: body,
    });
  }
}
