import { TouchPosition, SwipeDirection } from "@/types/game";
import { SWIPE_THRESHOLD, GRID_SIZE } from "@/constants/game";

/**
 * Определяет направление свайпа на основе начальной и конечной позиции
 */
export const detectSwipeDirection = (
  start: TouchPosition,
  end: TouchPosition
): SwipeDirection => {
  const deltaX = end.x - start.x;
  const deltaY = end.y - start.y;

  // Проверяем, что свайп достаточно длинный
  const isHorizontal = Math.abs(deltaX) > Math.abs(deltaY);
  const isLongEnough =
    Math.abs(isHorizontal ? deltaX : deltaY) > SWIPE_THRESHOLD;

  if (!isLongEnough) {
    return SwipeDirection.NONE;
  }

  if (isHorizontal) {
    return deltaX > 0 ? SwipeDirection.RIGHT : SwipeDirection.LEFT;
  } else {
    return deltaY > 0 ? SwipeDirection.DOWN : SwipeDirection.UP;
  }
};

/**
 * Вычисляет целевой индекс на основе направления свайпа
 */
export const getTargetIndex = (
  currentIndex: number,
  direction: SwipeDirection
): number => {
  switch (direction) {
    case SwipeDirection.LEFT:
      return currentIndex - 1;
    case SwipeDirection.RIGHT:
      return currentIndex + 1;
    case SwipeDirection.UP:
      return currentIndex - GRID_SIZE;
    case SwipeDirection.DOWN:
      return currentIndex + GRID_SIZE;
    default:
      return currentIndex;
  }
};
