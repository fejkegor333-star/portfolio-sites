-- CreateEnum
CREATE TYPE "PaymentProviderKey" AS ENUM ('NOWPAYMENTS', 'TON', 'CRYPTOBOT', 'TELEGRAM', 'PUBLIC_URLS');

-- CreateTable
CREATE TABLE "PaymentProviderCredentials" (
    "id" TEXT NOT NULL,
    "provider" "PaymentProviderKey" NOT NULL,
    "secrets" JSONB NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PaymentProviderCredentials_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PaymentProviderCredentials_provider_key" ON "PaymentProviderCredentials"("provider");
