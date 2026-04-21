import { NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
export class PrismaMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    console.log(`Thoi gian log: ${new Date().toDateString()}`);
    console.log(req.baseUrl);
    next();
  }
}
