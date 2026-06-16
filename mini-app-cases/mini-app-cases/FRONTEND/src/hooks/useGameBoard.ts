import { useState, useCallback, useEffect } from "react";
import { Gift, GameSlots, TouchPosition } from "@/types/game";
import { ANIMATION_DURATION } from "@/constants/game";
import {
  areNeighbors,
  canMerge,
  performMerge,
  performSwap,
  isValidIndex,
} from "@/utils/gameLogic";
import { detectSwipeDirection, getTargetIndex } from "@/utils/swipeDetection";

export const useGameBoard = (initialSlots: GameSlots) => {
  const [slots, setSlots] = useState<GameSlots>(initialSlots);
  const [draggedSlot, setDraggedSlot] = useState<number | null>(null);
  const [touchStart, setTouchStart] = useState<TouchPosition | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);

  // Обновляем слоты когда изменяется initialSlots (когда загружаются данные с сервера)
  useEffect(() => {
    setSlots(initialSlots);
  }, [initialSlots]);

  const handleTouchStart = useCallback(
    (index: number, e: React.TouchEvent) => {
      if (!slots[index]) return;

      const touch = e.touches[0];
      setTouchStart({ x: touch.clientX, y: touch.clientY });
      setDraggedSlot(index);
    },
    [slots]
  );

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (draggedSlot === null || !touchStart) return;
      e.preventDefault();
    },
    [draggedSlot, touchStart]
  );

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      if (draggedSlot === null || !touchStart) return;

      const touch = e.changedTouches[0];
      const touchEnd = { x: touch.clientX, y: touch.clientY };

      const direction = detectSwipeDirection(touchStart, touchEnd);
      const targetIndex = getTargetIndex(draggedSlot, direction);

      // Проверяем валидность целевого индекса
      if (
        !isValidIndex(targetIndex) ||
        !areNeighbors(draggedSlot, targetIndex)
      ) {
        setDraggedSlot(null);
        setTouchStart(null);
        return;
      }

      const fromGift = slots[draggedSlot];
      const toGift = slots[targetIndex];

      setIsAnimating(true);

      setTimeout(() => {
        let newSlots: GameSlots;

        // Пытаемся мерджить если обе карты существуют
        if (fromGift && toGift && canMerge(fromGift, toGift)) {
          newSlots = performMerge(slots, draggedSlot, targetIndex);
        } else {
          // Иначе свапаем (работает и с пустыми слотами)
          newSlots = performSwap(slots, draggedSlot, targetIndex);
        }

        setSlots(newSlots);
        setIsAnimating(false);
        setDraggedSlot(null);
        setTouchStart(null);
      }, ANIMATION_DURATION);
    },
    [draggedSlot, touchStart, slots]
  );

  return {
    slots,
    draggedSlot,
    isAnimating,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
  };
};
