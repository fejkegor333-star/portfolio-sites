-- TON payout / webhook: bind sender address to user (schema field existed without migration)
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "tonWalletAddress" TEXT;
