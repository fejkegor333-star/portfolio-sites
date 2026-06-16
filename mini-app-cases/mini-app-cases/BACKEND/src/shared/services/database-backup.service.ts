import {
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { execFile } from 'child_process';
import { promisify } from 'util';
import { existsSync, statSync, unlinkSync } from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';
import { BotService } from './bot.service';

const execFileAsync = promisify(execFile);

const TELEGRAM_DOC_MAX_BYTES = 48 * 1024 * 1024;

@Injectable()
export class DatabaseBackupService {
  private readonly logger = new Logger(DatabaseBackupService.name);

  constructor(
    private readonly config: ConfigService,
    private readonly bot: BotService,
  ) {}

  async runManualBackup(): Promise<{
    success: boolean;
    fileName: string;
    bytes: number;
    recipients: { sent: number; failed: number };
    trigger: 'manual';
  }> {
    return this.runBackupInternal('manual');
  }

  async runScheduledBackup(): Promise<void> {
    try {
      await this.runBackupInternal('scheduled');
      this.logger.log('Scheduled DB backup completed');
    } catch (e) {
      this.logger.error(
        'Scheduled DB backup failed',
        e instanceof Error ? e.stack : e,
      );
    }
  }

  private async runBackupInternal<T extends 'manual' | 'scheduled'>(
    trigger: T,
  ): Promise<{
    success: boolean;
    fileName: string;
    bytes: number;
    recipients: { sent: number; failed: number };
    trigger: T;
  }> {
    const url = this.config.get<string>('DATABASE_URL')?.trim();
    if (!url) {
      throw new HttpException(
        'DATABASE_URL не задан',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }

    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const fileName = `mergeverse-db-${stamp}.sql`;
    const filePath = join(tmpdir(), fileName);

    const configured = this.config.get<string>('PG_DUMP_PATH')?.trim();
    const pgDumpBin =
      configured ||
      (process.platform === 'win32' ? 'pg_dump.exe' : 'pg_dump');

    try {
      await execFileAsync(
        pgDumpBin,
        ['--dbname', url, '-f', filePath, '--no-owner', '--no-acl'],
        {
          maxBuffer: 256 * 1024 * 1024,
          timeout: 30 * 60 * 1000,
          windowsHide: true,
        },
      );
    } catch (err) {
      this.logger.error('pg_dump failed', err);
      if (existsSync(filePath)) {
        try {
          unlinkSync(filePath);
        } catch {
          /* ignore */
        }
      }
      const msg =
        err instanceof Error && err.message
          ? err.message
          : 'Не удалось выполнить pg_dump';
      throw new HttpException(
        {
          message: msg,
          hint:
            'Установите клиент PostgreSQL (pg_dump в PATH) или укажите полный путь в PG_DUMP_PATH.',
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }

    if (!existsSync(filePath)) {
      throw new HttpException(
        'Файл дампа не создан',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }

    const size = statSync(filePath).size;
    if (size > TELEGRAM_DOC_MAX_BYTES) {
      try {
        unlinkSync(filePath);
      } catch {
        /* ignore */
      }
      throw new HttpException(
        `Размер дампа ${size} байт превышает безопасный лимит для Telegram (~50 МБ).`,
        HttpStatus.PAYLOAD_TOO_LARGE,
      );
    }

    const mb = (size / 1024 / 1024).toFixed(2);
    const caption =
      trigger === 'manual'
        ? `Ручной бэкап БД MergeVerse\n${fileName}\n${mb} МБ`
        : `Ежедневный бэкап БД MergeVerse\n${fileName}\n${mb} МБ`;

    let recipients: { sent: number; failed: number };
    try {
      recipients = await this.bot.sendDocumentToAdmins(
        filePath,
        fileName,
        caption,
      );
    } catch (e) {
      try {
        unlinkSync(filePath);
      } catch {
        /* ignore */
      }
      const msg = e instanceof Error ? e.message : 'Ошибка отправки в Telegram';
      throw new HttpException(msg, HttpStatus.SERVICE_UNAVAILABLE);
    }

    try {
      unlinkSync(filePath);
    } catch (e) {
      this.logger.warn(`Could not delete temp backup ${filePath}`, e);
    }

    return {
      success: true,
      fileName,
      bytes: size,
      recipients,
      trigger,
    };
  }
}
