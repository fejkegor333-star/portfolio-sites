import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import type { Request } from 'express';
import { PrismaService } from '../services/prisma.service';
import { ConfigService } from '@nestjs/config';
import { UserBanService } from '../services/user-ban.service';
import {
  AUTH_ACCESS_COOKIE_BASE,
  AUTH_ACCESS_COOKIE_HOST_PREFIX,
  getAuthAccessCookieName,
} from '../constants/auth-cookie';

function jwtFromCookie(req: Request): string | null {
  const cookies = req?.cookies ?? {};
  const primary = cookies[getAuthAccessCookieName()];
  if (typeof primary === 'string' && primary.length > 0) {
    return primary;
  }
  const hostPrefixed = cookies[AUTH_ACCESS_COOKIE_HOST_PREFIX];
  if (typeof hostPrefixed === 'string' && hostPrefixed.length > 0) {
    return hostPrefixed;
  }
  const legacy = cookies[AUTH_ACCESS_COOKIE_BASE];
  if (typeof legacy === 'string' && legacy.length > 0) {
    return legacy;
  }
  return null;
}

/** Сначала Bearer: после логина axios шлёт свежий JWT, а старая httpOnly-cookie ещё может жить до перезаписи — иначе 401. */
function jwtFromBearerThenCookie(req: Request): string | null {
  const bearer = ExtractJwt.fromAuthHeaderAsBearerToken()(req);
  if (typeof bearer === 'string' && bearer.length > 0) {
    return bearer;
  }
  return jwtFromCookie(req);
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly prisma: PrismaService,
    private readonly userBan: UserBanService,
    configService: ConfigService,
  ) {
    super({
      jwtFromRequest: jwtFromBearerThenCookie,
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow<string>('JWT_SECRET'),
    });
  }

  async validate(payload: any) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: payload.id },
        select: {
          id: true,
          role: true,
        },
      });

      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      const effectivelyBanned = await this.userBan.resolveEffectiveBanned(
        user.id,
      );
      if (effectivelyBanned) {
        throw new UnauthorizedException('User is banned');
      }

      return {
        id: user.id,
        isBanned: false,
        role: user.role,
      };
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new UnauthorizedException('Invalid token');
    }
  }
}
