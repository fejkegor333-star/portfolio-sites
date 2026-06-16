-- AlterEnum
ALTER TYPE "SystemSettingsName" ADD VALUE 'ADMIN_STATS_DISPLAY';

-- AlterTable
ALTER TABLE "User" ADD COLUMN "bannedUntil" TIMESTAMP(3);
