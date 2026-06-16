-- CreateEnum
CREATE TYPE "CollectionPrizeKind" AS ENUM ('VERTICAL_LINE', 'HORIZONTAL_LINE', 'FULL_COLLECTION');

-- AlterTable
ALTER TABLE "Item" ADD COLUMN "collectionGridEligibleFrom" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "CollectionPrizeClaim" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "cycleKey" TEXT NOT NULL,
    "kind" "CollectionPrizeKind" NOT NULL,
    "lineKey" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CollectionPrizeClaim_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CollectionPrizeClaim_userId_cycleKey_kind_lineKey_key" ON "CollectionPrizeClaim"("userId", "cycleKey", "kind", "lineKey");

-- CreateIndex
CREATE INDEX "CollectionPrizeClaim_userId_idx" ON "CollectionPrizeClaim"("userId");

-- AddForeignKey
ALTER TABLE "CollectionPrizeClaim" ADD CONSTRAINT "CollectionPrizeClaim_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
