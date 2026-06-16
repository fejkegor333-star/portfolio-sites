-- ReferralLink + SystemSettingsName.COLLECTION_SEASON
ALTER TYPE "SystemSettingsName" ADD VALUE 'COLLECTION_SEASON';

CREATE TABLE "ReferralLink" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ReferralLink_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ReferralLink_slug_key" ON "ReferralLink"("slug");
CREATE INDEX "ReferralLink_userId_idx" ON "ReferralLink"("userId");

ALTER TABLE "ReferralLink" ADD CONSTRAINT "ReferralLink_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
