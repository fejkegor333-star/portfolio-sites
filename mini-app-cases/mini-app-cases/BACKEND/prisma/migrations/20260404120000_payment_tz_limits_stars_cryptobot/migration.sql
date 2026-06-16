-- AlterEnum: add new payment providers (idempotent)
DO $$ BEGIN
  ALTER TYPE "Provider" ADD VALUE 'TELEGRAM_STARS';
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  ALTER TYPE "Provider" ADD VALUE 'CRYPTO_BOT';
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- User: last deposit timestamp for 15-day withdrawal rule
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "lastCompletedDepositAt" TIMESTAMP(3);

-- Payout: exact debit for failed payout refunds
ALTER TABLE "Payout" ADD COLUMN IF NOT EXISTS "debitedFromBalance" DECIMAL(65,30);
