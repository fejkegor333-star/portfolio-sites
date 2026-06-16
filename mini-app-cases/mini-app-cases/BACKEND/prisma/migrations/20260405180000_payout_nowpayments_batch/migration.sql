-- Batch withdrawal id from POST /v1/payout (NOWPayments mass payouts)
ALTER TABLE "Payout" ADD COLUMN "nowpaymentsBatchId" TEXT;
