-- Craft grid is per (user, gift); was wrongly unique only on (user, x, y) which hid
-- other gifts' pieces and caused "Position is already occupied" on an empty-looking board.

DROP INDEX IF EXISTS "CraftItem_userId_positionX_positionY_key";

CREATE UNIQUE INDEX "CraftItem_userId_giftId_positionX_positionY_key" ON "CraftItem"("userId", "giftId", "positionX", "positionY");
