import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import {
  isEffectivelyBanned,
  shouldClearExpiredTempBan,
} from '../utils/user-ban';

@Injectable()
export class UserBanService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Снимает истёкший временный бан в БД и возвращает актуальный флаг «заблокирован».
   */
  async resolveEffectiveBanned(userId: string): Promise<boolean> {
    const u = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { isBanned: true, bannedUntil: true },
    });
    if (!u) return false;
    if (shouldClearExpiredTempBan(u.isBanned, u.bannedUntil)) {
      await this.prisma.user.update({
        where: { id: userId },
        data: { isBanned: false, bannedUntil: null },
      });
      return false;
    }
    return isEffectivelyBanned(u.isBanned, u.bannedUntil);
  }
}
