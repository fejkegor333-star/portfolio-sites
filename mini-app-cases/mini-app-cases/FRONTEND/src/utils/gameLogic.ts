import { Gift, GameSlots } from "@/types/game";
import { GRID_SIZE, MAX_LEVEL } from "@/constants/game";

/**
 * Проверяет, являются ли два слота соседними
 */
export const areNeighbors = (index1: number, index2: number): boolean => {
  const row1 = Math.floor(index1 / GRID_SIZE);
  const col1 = index1 % GRID_SIZE;
  const row2 = Math.floor(index2 / GRID_SIZE);
  const col2 = index2 % GRID_SIZE;

  // Горизонтальное или вертикальное соседство
  return (
    (row1 === row2 && Math.abs(col1 - col2) === 1) ||
    (col1 === col2 && Math.abs(row1 - row2) === 1)
  );
};

/**
 * Проверяет возможность мерджа двух карт
 */
export const canMerge = (gift1: Gift | null, gift2: Gift | null): boolean => {
  if (!gift1 || !gift2) return false;

  return (
    gift1.giftName === gift2.giftName &&
    gift1.level === gift2.level &&
    gift1.level < MAX_LEVEL
  );
};

/**
 * Выполняет мердж двух карт
 */
export const performMerge = (
  slots: GameSlots,
  fromIndex: number,
  toIndex: number
): GameSlots => {
  const newSlots = [...slots];
  const toGift = slots[toIndex];

  if (!toGift) return slots;

  newSlots[fromIndex] = null;
  newSlots[toIndex] = {
    id: Date.now().toString(),
    level: toGift.level + 1,
    lottieUrl: toGift.lottieUrl,
    giftName: toGift.giftName,
  };

  return newSlots;
};

/**
 * Выполняет свап двух карт
 */
export const performSwap = (
  slots: GameSlots,
  fromIndex: number,
  toIndex: number
): GameSlots => {
  const newSlots = [...slots];
  [newSlots[fromIndex], newSlots[toIndex]] = [
    newSlots[toIndex],
    newSlots[fromIndex],
  ];
  return newSlots;
};

/**
 * Валидирует индекс слота
 */
export const isValidIndex = (index: number): boolean => {
  return index >= 0 && index < GRID_SIZE * GRID_SIZE;
};
