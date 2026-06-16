import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { BadRequestException, Logger, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { applyPrismaMigrationsOnBoot } from './prisma-migrate-on-boot';
import { join } from 'path';
import { mkdirSync } from 'fs';
import * as express from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';

async function bootstrap() {
  const NODE_ENV = process.env.NODE_ENV;
  const logger = new Logger('Bootstrap');
  applyPrismaMigrationsOnBoot(logger);
  const app = await NestFactory.create(AppModule, { rawBody: true });
  const expressApp = app.getHttpAdapter().getInstance() as express.Express;
  expressApp.set('trust proxy', 1);
  app.use(cookieParser());
  expressApp.use((req, res, next) => {
    const pathOnly = (req.originalUrl ?? req.url ?? '').split('?')[0];
    if (req.method === 'POST' && pathOnly === '/api/user/telegram') {
      const t0 = Date.now();
      const cl = req.headers['content-length'] ?? '?';
      logger.log(`[telegram-auth] POST begin content-length=${cl}`);
      res.on('finish', () => {
        logger.log(
          `[telegram-auth] POST end status=${res.statusCode} durMs=${Date.now() - t0}`,
        );
      });
    }
    next();
  });
  // CSP на JSON-API почти не нужен; жёсткий CSP + HSTS раньше дублировали Caddy и мешали отладке.
  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      hidePoweredBy: true,
      noSniff: true,
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
      xssFilter: true,
    }),
  );
  const uploadsRoot = join(process.cwd(), 'uploads');
  mkdirSync(join(uploadsRoot, 'banners'), { recursive: true });
  app
    .getHttpAdapter()
    .getInstance()
    .use(
      '/uploads',
      express.static(uploadsRoot, {
        maxAge: '7d',
        etag: true,
        setHeaders: (res, filePath) => {
          res.setHeader('X-Content-Type-Options', 'nosniff');
          res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
          const lower = filePath.toLowerCase();
          if (
            lower.endsWith('.svg') ||
            lower.endsWith('.html') ||
            lower.endsWith('.htm')
          ) {
            res.setHeader(
              'Content-Security-Policy',
              "default-src 'none'; sandbox",
            );
          }
        },
      }),
    );

  app.setGlobalPrefix('api');

  const corsOrigins = new Set([
    'https://testappdgsg.sbs',
    'https://www.testappdgsg.sbs',
    'http://localhost:3000',
    'http://localhost:3001',
  ]);
  const webappUrl = process.env.WEBAPP_URL?.trim();
  if (webappUrl) {
    try {
      corsOrigins.add(new URL(webappUrl).origin);
    } catch {
      /* ignore invalid URL */
    }
  }
  const adminWeb = process.env.ADMIN_WEBAPP_URL?.trim();
  if (adminWeb) {
    try {
      corsOrigins.add(new URL(adminWeb).origin);
    } catch {
      /* ignore invalid URL */
    }
  }

  app.enableCors({
    origin: (origin, callback) => {
      if (!origin) {
        callback(null, true);
        return;
      }
      try {
        const o = new URL(origin).origin;
        if (corsOrigins.has(o)) {
          callback(null, true);
          return;
        }
      } catch {
        /* ignore */
      }
      callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-Admin-Otp-Token',
      'X-Requested-With',
      'Accept',
      'Origin',
      'Cookie',
    ],
    exposedHeaders: ['Authorization'],
  });

  if (NODE_ENV !== 'production') {
    const config = new DocumentBuilder()
      .setTitle('Arctic pay API')
      .setDescription('Arctic pay API endpoints')
      .setVersion('1.0')
      .addBearerAuth(
        {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          in: 'header',
        },
        'JWT',
      )
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('docs', app, document, {
      swaggerOptions: {
        operationsSorter: (a: any, b: any) => {
          // 1) Make order a Record<string,number> so indexing by any string is allowed
          const order: Record<string, number> = {
            post: 1,
            patch: 2,
            delete: 3,
            get: 4,
          };

          // 2) Cast a.get('method') to string, then lowercase
          const methodA = (a.get('method') as string).toLowerCase();
          const methodB = (b.get('method') as string).toLowerCase();

          // 3) Now safe to index
          const rankA = order[methodA] ?? 99;
          const rankB = order[methodB] ?? 99;

          if (rankA < rankB) return -1;
          if (rankA > rankB) return 1;
          // fallback to path compare
          const pathA = a.get('path') as string;
          const pathB = b.get('path') as string;
          return pathA.localeCompare(pathB);
        },
      },
    });
  }

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      exceptionFactory: (errors) => {
        if (NODE_ENV === 'production') {
          logger.warn(`Validation failed (${Array.isArray(errors) ? errors.length : 0} field(s))`);
        } else {
          logger.error(errors);
        }
        return new BadRequestException(errors);
      },
    }),
  );

  const port = Number(process.env.PORT ?? 6001);
  // Docker / reverse-proxy: must listen on all interfaces (127.0.0.1-only breaks Caddy → backend:PORT).
  await app.listen(port, '0.0.0.0');
  logger.log(`HTTP server listening on http://0.0.0.0:${port}`);
}
bootstrap();
