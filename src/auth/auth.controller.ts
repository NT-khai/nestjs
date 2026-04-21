import {
  Post,
  Controller,
  Body,
  HttpStatus,
  Req,
  UseGuards,
  Res,
  Get,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { SignUpDto } from './dto/signUp.dto';
import { ResponseDto } from 'src/common/responseDto';
import { UserResponseDto } from './dto/user-responseDto';
import { AuthGuard } from '@nestjs/passport';
import { type Response, type Request } from 'express';
import { PayloadDto } from './dto/payload.dto';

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

  @Get('profile')
  @UseGuards(AuthGuard('jwt'))
  async profile(@Req() req: Request) {
    const payload = req.user as PayloadDto;
    const user = await this.auth.profile(payload.user_id);
    return {
      status: HttpStatus.OK,
      message: 'Trang Cá Nhân',
      data: {
        username: user?.username,
        email: user?.email,
        tendangnhap: user?.tendangnhap,
        status: user?.status,
        role: user?.role,
      },
    };
  }
}
