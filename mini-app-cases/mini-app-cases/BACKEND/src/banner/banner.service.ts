import {
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from 'src/shared/services/prisma.service';

@Injectable()
export class BannerService {
  private readonly logger = new Logger(BannerService.name);

  constructor(private readonly prisma: PrismaService) {}

  async listPublic() {
    const rows = await this.prisma.appBanner.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      select: {
        id: true,
        name: true,
        lottieUrl: true,
        imageUrl: true,
        sortOrder: true,
      },
    });
    return { banners: rows };
  }

  async listAll() {
    return this.prisma.appBanner.findMany({
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    });
  }

  async create(data: {
    name: string;
    lottieUrl?: string | null;
    imageUrl?: string | null;
    isActive?: boolean;
    sortOrder?: number;
  }) {
    const lottieUrl = data.lottieUrl?.trim() || null;
    const imageUrl = data.imageUrl?.trim() || null;
    if (!lottieUrl && !imageUrl) {
      throw new BadRequestException('Укажите lottieUrl или imageUrl');
    }
    return this.prisma.appBanner.create({
      data: {
        name: data.name.trim(),
        lottieUrl,
        imageUrl,
        isActive: data.isActive ?? false,
        sortOrder: data.sortOrder ?? 0,
      },
    });
  }

  async update(
    id: string,
    data: Partial<{
      name: string;
      lottieUrl: string | null;
      imageUrl: string | null;
      isActive: boolean;
      sortOrder: number;
    }>,
  ) {
    try {
      const current = await this.prisma.appBanner.findUnique({
        where: { id },
      });
      if (!current) {
        throw new HttpException('Banner not found', HttpStatus.NOT_FOUND);
      }

      const nextLottie =
        data.lottieUrl !== undefined
          ? data.lottieUrl
            ? data.lottieUrl.trim()
            : null
          : current.lottieUrl;
      const nextImage =
        data.imageUrl !== undefined
          ? data.imageUrl
            ? data.imageUrl.trim()
            : null
          : current.imageUrl;

      if (!nextLottie && !nextImage) {
        throw new BadRequestException('Нужен lottieUrl или imageUrl');
      }

      return await this.prisma.appBanner.update({
        where: { id },
        data: {
          ...(data.name !== undefined ? { name: data.name.trim() } : {}),
          ...(data.lottieUrl !== undefined ? { lottieUrl: nextLottie } : {}),
          ...(data.imageUrl !== undefined ? { imageUrl: nextImage } : {}),
          ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
          ...(data.sortOrder !== undefined ? { sortOrder: data.sortOrder } : {}),
        },
      });
    } catch (e) {
      if (e instanceof BadRequestException) throw e;
      if (e instanceof HttpException) throw e;
      this.logger.error('Banner update failed', e);
      throw new HttpException('Banner not found', HttpStatus.NOT_FOUND);
    }
  }

  async delete(id: string) {
    try {
      await this.prisma.appBanner.delete({ where: { id } });
      return { success: true, id };
    } catch {
      throw new HttpException('Banner not found', HttpStatus.NOT_FOUND);
    }
  }
}
