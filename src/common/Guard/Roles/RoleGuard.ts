import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES } from './Role';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.get<string[]>(ROLES, context.getHandler());
    console.log(roles);
    if (!roles) {
      return true; // nếu không set @Roles thì cho qua
    }

    const request = context.switchToHttp().getRequest();
    console.log(request);
    const user = request.user; // lấy từ JWT payload
    console.log(user);

    if (!user?.role) {
      throw new ForbiddenException('Bạn chưa đăng nhập hoặc không có vai trò');
    }

    if (!roles.includes(user.role)) {
      throw new ForbiddenException('Bạn không có quyền truy cập');
    }
    return true;
  }
}
