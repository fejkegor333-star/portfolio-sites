-- CreateEnum
CREATE TYPE "ReferralEarningKind" AS ENUM ('DEPOSIT_LEVEL_1', 'DEPOSIT_LEVEL_2', 'FULL_COLLECTION');

-- CreateTable
CREATE TABLE "ReferralEarning" (
    "id" TEXT NOT NULL,
    "beneficiaryId" TEXT NOT NULL,
    "sourceUserId" TEXT NOT NULL,
    "kind" "ReferralEarningKind" NOT NULL,
    "amount" DECIMAL(14,4) NOT NULL,
    "depositAmountUsd" DECIMAL(14,4),
    "paymentId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ReferralEarning_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ReferralEarning_beneficiaryId_createdAt_idx" ON "ReferralEarning"("beneficiaryId", "createdAt");

-- CreateIndex
CREATE INDEX "ReferralEarning_sourceUserId_idx" ON "ReferralEarning"("sourceUserId");

-- AddForeignKey
ALTER TABLE "ReferralEarning" ADD CONSTRAINT "ReferralEarning_beneficiaryId_fkey" FOREIGN KEY ("beneficiaryId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReferralEarning" ADD CONSTRAINT "ReferralEarning_sourceUserId_fkey" FOREIGN KEY ("sourceUserId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReferralEarning" ADD CONSTRAINT "ReferralEarning_paymentId_fkey" FOREIGN KEY ("paymentId") REFERENCES "Payment"("id") ON DELETE SET NULL ON UPDATE CASCADE;
