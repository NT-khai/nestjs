import { PrismaService } from 'src/prisma/prisma.service';
import {
  Injectable,
  UnauthorizedException,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { CreatePlaceDto } from './dto/create-place.dto';
import { UpdatePlaceDto } from './dto/update-place.dto';

@Injectable()
export class PlaceService {
  constructor(private readonly prisma: PrismaService) {}

  async displayOnePlace(placeId: number) {
    const place = await this.prisma.places.findFirst({
      where: { place_id: placeId },
    });

    if (!place) {
      throw new UnauthorizedException('Địa Điểm Này Không Tồn Tại');
    }
    return place;
  }

  async displayByCategorie(
    categoryName: string,
    page: number = 1,
    limit: number = 10,
  ) {
    const Category = await this.prisma.categories.findFirst({
      where: { category_name: categoryName },
    });

    if (!Category) {
      throw new NotFoundException('Category này chưa được cập nhật');
    }

    const [places, total] = await Promise.all([
      this.prisma.places.findMany({
        where: { category_id: Category.category_id },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.places.count({
        where: { category_id: Category.category_id },
      }),
    ]);

    return {
      data: places,
      pagination: {
        currentPage: page,
        pageSize: limit,
        totalItems: total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async displayAllPlaces(page: number = 1, limit: number = 10) {
    const places = await this.prisma.places.findMany({
      skip: (page - 1) * limit,
      take: limit,
    });

    const total = await this.prisma.places.count();

    return {
      data: places,
      pagination: {
        currentPage: page,
        pageSize: limit,
        totalItems: total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async displayPlacesByUser(
    userId: number,
    page: number = 1,
    limit: number = 10,
  ) {
    const [places, total] = await Promise.all([
      this.prisma.places.findMany({
        where: { user_id: userId },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { created_at: 'desc' },
      }),
      this.prisma.places.count({
        where: { user_id: userId },
      }),
    ]);

    return {
      data: places,
      pagination: {
        currentPage: page,
        pageSize: limit,
        totalItems: total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async addPlace(newPlace: CreatePlaceDto) {
    try {
      const place = await this.prisma.places.create({
        data: newPlace,
      });
      return place;
    } catch (error) {
      throw new BadRequestException('Không thể tạo địa điểm: ' + error);
    }
  }

  async updatePlace(
    placeId: number,
    updateData: UpdatePlaceDto,
    currentUser: { user_id: number; role: string },
  ) {
    const place = await this.prisma.places.findUnique({
      where: { place_id: placeId },
    });

    if (!place) {
      throw new NotFoundException('Place không tồn tại');
    }

    if (currentUser.role !== 'admin' && place.user_id !== currentUser.user_id) {
      throw new ForbiddenException('Bạn không có quyền sửa Place này');
    }

    return this.prisma.places.update({
      where: { place_id: placeId },
      data: updateData,
    });
  }

  async deletePlace(
    placeId: number,
    currentUser: { user_id: number; role: string },
  ) {
    const place = await this.prisma.places.findUnique({
      where: { place_id: placeId },
    });

    if (!place) {
      throw new NotFoundException('Place không tồn tại');
    }

    // Chỉ cho phép nếu là admin hoặc là chủ sở hữu
    if (currentUser.role !== 'admin' && place.user_id !== currentUser.user_id) {
      throw new ForbiddenException('Bạn không có quyền xóa Place này');
    }

    return this.prisma.places.delete({
      where: { place_id: placeId },
    });
  }
}
