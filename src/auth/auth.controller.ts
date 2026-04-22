import {
  Post,
  Controller,
  Body,
  HttpStatus,
  Req,
  UseGuards,
  Res,
  Get,
  Patch,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { SignUpDto } from './dto/signUp.dto';
import { ResponseDto } from 'src/common/responseDto';
import { UserResponseDto } from './dto/user-responseDto';
import { AuthGuard } from '@nestjs/passport';
import { type Response, type Request } from 'express';
import { PayloadDto } from './dto/payload.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Controller('Auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}
  // Đăng kí
  @Post('Sign-Up')
  async signUp(@Body() req: SignUpDto): Promise<ResponseDto<UserResponseDto>> {
    const user = await this.auth.signUp(req);
    return {
      status: HttpStatus.CREATED,
      message: 'Đăng Kí Thành Công',
      data: user,
    };
  }

  @Post('Sign-In')
  @UseGuards(AuthGuard('local'))
  async signIn(@Req() req: Request, @Res() res: Response) {
    console.log(req);
    // đăng nhập
    const { acc_token, ref_token } = await this.auth.signIn(
      req.user as PayloadDto,
    );

    res.cookie('acc_token', acc_token, {
      httpOnly: true,
      secure: true,
      sameSite: 'strict',
    });

    res.cookie('ref_token', ref_token, {
      httpOnly: true,
      secure: true,
      sameSite: 'strict',
    });

    return res.status(HttpStatus.OK).json({
      status: HttpStatus.OK,
      message: 'Đăng nhập thành công',
      data: {
        acc_token,
        ref_token,
      },
    });
  }

  @Post('Sign-Out')
  async signOut(@Res() res: Response) {
    // Xóa cookie access token và refresh token
    res.clearCookie('acc_token', { httpOnly: true, sameSite: 'strict' });
    res.clearCookie('ref_token', { httpOnly: true, sameSite: 'strict' });

    // Có thể trả về thông báo
    return res.status(200).json({ message: 'Đăng xuất thành công' });
  }

  @Get('profile')
  @UseGuards(AuthGuard('jwt'))
  async profile(@Req() req: Request) {
    const payload = req.user as PayloadDto;
    const user = await this.auth.profile(payload.user_id);
    return {
      status: HttpStatus.OK,
      message: 'Trang Cá Nhân',
      data: {
        user_id: user?.user_id,
        username: user?.username,
        email: user?.email,
        tendangnhap: user?.tendangnhap,
        status: user?.status,
        role: user?.role,
      },
    };
  }

  @Patch('Me')
  @UseGuards(AuthGuard('jwt'))
  async update(@Req() req: Request, @Body() data: UpdateUserDto) {
    const payload = req.user as PayloadDto;
    const user = await this.auth.update(payload.user_id, data);
    return {
      status: HttpStatus.OK,
      message: 'Cap Nhat Thanh Cong',
      data: {
        user_id: user?.user_id,
        username: user?.username,
        email: user?.email,
        tendangnhap: user?.tendangnhap,
        status: user?.status,
        role: user?.role,
      },
    };
  }
}
