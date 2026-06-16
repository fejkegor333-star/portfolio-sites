import { execSync } from 'node:child_process';
import { Logger } from '@nestjs/common';

/**
 * Applies pending Prisma migrations before the HTTP server starts.
 * Set SKIP_PRISMA_MIGRATE=1 to disable (e.g. local scripts).
 */
export function applyPrismaMigrationsOnBoot(logger = new Logger('PrismaMigrate')): void {
  if (process.env.SKIP_PRISMA_MIGRATE === '1') {
    logger.warn('SKIP_PRISMA_MIGRATE=1 — migrate deploy skipped');
    return;
  }

  try {
    execSync('npx prisma migrate deploy', {
      cwd: process.cwd(),
      stdio: 'inherit',
      env: process.env,
      shell: process.platform === 'win32' ? (process.env.ComSpec ?? 'cmd.exe') : '/bin/sh',
    });
    logger.log('Database migrations applied (prisma migrate deploy)');
  } catch {
    logger.error(
      'prisma migrate deploy failed — fix DB/migrations or set SKIP_PRISMA_MIGRATE=1',
    );
    throw new Error('Prisma migrate deploy failed');
  }
}
