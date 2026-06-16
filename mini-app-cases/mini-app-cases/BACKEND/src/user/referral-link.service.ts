import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/shared/services/prisma.service';
import { CreateReferralLinkDto } from './dto/create-referral-link.dto';

const SLUG_RE = /^[a-z0-9][a-z0-9_-]{2,31}$/;
const MAX_LINKS = 10;

@Injectable()
export class ReferralLinkService {
  constructor(private readonly prisma: PrismaService) {}

  async list(userId: string) {
    return this.prisma.referralLink.findMany({
      where: { userId },
      orderBy: { createdAt: 'asc' },
    });
  }

  async create(userId: string, dto: CreateReferralLinkDto) {
    const count = await this.prisma.referralLink.count({ where: { userId } });
    if (count >= MAX_LINKS) {
      throw new HttpException(
        `Maximum ${MAX_LINKS} referral links per user`,
        HttpStatus.BAD_REQUEST,
      );
    }

    const slug = dto.slug.trim().toLowerCase();
    if (!SLUG_RE.test(slug)) {
      throw new HttpException(
        'Invalid slug: 3–32 chars, start with letter/digit, only a-z 0-9 _ -',
        HttpStatus.BAD_REQUEST,
      );
    }

    try {
      return await this.prisma.referralLink.create({
        data: {
          userId,
          slug,
          label: dto.label.trim().slice(0, 64),
        },
      });
    } catch {
      throw new HttpException('Slug already taken', HttpStatus.CONFLICT);
    }
  }

  async remove(userId: string, id: string) {
    const res = await this.prisma.referralLink.deleteMany({
      where: { id, userId },
    });
    if (res.count === 0) {
      throw new HttpException('Link not found', HttpStatus.NOT_FOUND);
    }
    return { ok: true };
  }
}
