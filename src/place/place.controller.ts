import { AuthService } from 'src/auth/auth.service';
import { PlaceService } from './place.service';
import { Roles } from 'src/common/Guard/Roles/Role';
import { RolesGuard } from 'src/common/Guard/Roles/RoleGuard';
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { CreatePlaceDto } from './dto/create-place.dto';
import { AuthGuard } from '@nestjs/passport';
import { type Request } from 'express';
import { PayloadDto } from 'src/auth/dto/payload.dto';
import { UpdatePlaceDto } from './dto/update-place.dto';

@Controller('Places')
export class PlaceController {
  constructor(
    private readonly auth: AuthService,
    private readonly placeService: PlaceService,
  ) {}

  @Get('by-category')
  async getPlacesByCategory(
    @Query('categoryName') categoryName: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    const data = await this.placeService.displayByCategorie(
      categoryName,
      Number(page),
      Number(limit),
    );
    return {
      status: HttpStatus.OK,
      message: 'Thành Công',
      data: data,
    };
  }

  @Get()
  async displayAllPlaces(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    const data = await this.placeService.displayAllPlaces(
      Number(page),
      Number(limit),
    );
    return {
      status: HttpStatus.OK,
      message: 'Thành Công',
      data: data,
    };
  }

  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('user', 'admin')
  @Get('Me')
  async displayMyPlaces(
    @Req() req: Request,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    const payload = req.user as PayloadDto;
    const data = await this.placeService.displayPlacesByUser(
      payload.user_id,
      Number(page),
      Number(limit),
    );

    return {
      status: HttpStatus.OK,
      message: 'Thành Công',
      data,
    };
  }

  @Get(':id')
  async displayOnePlace(@Param('id', ParseIntPipe) id: number) {
    const place = await this.placeService.displayOnePlace(id);
    return {
      status: HttpStatus.OK,
      message: 'Thành Công',
      data: place,
    };
  }

  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('user', 'admin')
  @Post()
  async addPlace(@Body() body: CreatePlaceDto, @Req() req: Request) {
    // gắn user_id từ JWT vào body
    const payload = req.user as PayloadDto;
    const newPlace = { ...body, user_id: payload.user_id };
    return this.placeService.addPlace(newPlace);
  }

  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('user', 'admin')
  @Patch(':id')
  async updatePlace(
    @Param('id', ParseIntPipe) placeId: number,
    @Body() body: UpdatePlaceDto,
    @Req() req: Request,
  ) {
    const { user_id, role } = req.user as PayloadDto;
    const place = await this.placeService.updatePlace(placeId, body, {
      user_id,
      role,
    });

    return {
      status: HttpStatus.OK,
      message: 'Cập Nhật Thành Công',
      data: place,
    };
  }

  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('user', 'admin')
  @Delete(':id')
  async deletePlace(@Param('id', ParseIntPipe) placeId: number, @Req() req: Request) {
    const { user_id, role } = req.user as PayloadDto;
    const place = await this.placeService.deletePlace(placeId, {
      user_id,
      role,
    });

    return {
      status: HttpStatus.OK,
      message: 'Xóa Thành Công',
      data: place,
    };
  }
}
