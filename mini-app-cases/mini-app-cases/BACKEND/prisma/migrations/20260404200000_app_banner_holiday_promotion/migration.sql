-- CreateTable
CREATE TABLE "AppBanner" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "lottieUrl" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AppBanner_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AppBanner_isActive_sortOrder_idx" ON "AppBanner"("isActive", "sortOrder");

-- CreateTable
CREATE TABLE "HolidayPackPromotion" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "packType" "PackType" NOT NULL,
    "discountPercent" INTEGER NOT NULL DEFAULT 0,
    "startsAt" TIMESTAMP(3),
    "endsAt" TIMESTAMP(3),
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "HolidayPackPromotion_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "HolidayPackPromotion_packType_isActive_idx" ON "HolidayPackPromotion"("packType", "isActive");
