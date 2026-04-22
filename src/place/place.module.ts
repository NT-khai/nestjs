import { Module } from '@nestjs/common';
import { PrismaModule } from 'src/prisma/prisma.module';
import { AuthModule } from 'src/auth/auth.module';
import { PlaceService } from './place.service';
import { PlaceController } from './place.controller';

@Module({
  imports: [PrismaModule, AuthModule],
  providers: [PlaceService],
  exports: [PlaceService],
  controllers: [PlaceController],
})
export class PlaceModule {}
