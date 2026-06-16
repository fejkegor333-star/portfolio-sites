"use client";

import { useGameBoard } from "@/hooks/useGameBoard";
import { INITIAL_SLOTS } from "@/data/initialSlots";
import { GameSlot, EmptySlot, GameBoardContainer, GameGrid } from "./game";
import {
  useCraftTable,
  useCraftItems,
  useRemoveItemFromCraftTable,
} from "@/hooks/useAuthQuery";
import { Loader2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useI18n } from "@/i18n/I18nContext";

interface GameBoardProps {
  theme: "light" | "dark";
  selectedGiftId?: string | null;
  onActionMessage?: (message: string) => void;
}

export function GameBoard({ theme, selectedGiftId, onActionMessage }: GameBoardProps) {
  const { t } = useI18n();
  const { data: craftTableData, isLoading, isFetching } =
    useCraftTable(selectedGiftId);
  const craftMutation = useCraftItems();
  const removeItemMutation = useRemoveItemFromCraftTable();
  const [selectedCards, setSelectedCards] = useState<string[]>([]);
  const [lastClickTime, setLastClickTime] = useState<{
    [key: string]: number;
  }>({});

  // Преобразуем данные из крафт-стола в формат слотов с ID
  const initialSlots = useMemo(() => {
    if (!craftTableData?.craftTable) {
      return INITIAL_SLOTS;
    }

    console.log("Craft table data:", craftTableData.craftTable);

    // Создаём пустой массив 16 слотов (4x4)
    const slots = Array(16).fill(null);

    // Заполняем слоты карточками из крафт-стола
    craftTableData.craftTable.forEach((item) => {
      const index = item.positionY * 4 + item.positionX;

      // Парсим level: "L1" -> 1, "L2" -> 2, и т.д.
      const levelNumber = parseInt(item.level.replace("L", ""));

      console.log(
        `Placing item at (${item.positionX}, ${item.positionY}) -> index ${index}, level: ${levelNumber}`,
        item
      );

      if (index >= 0 && index < 16) {
        slots[index] = {
          level: levelNumber,
          lottieUrl: item.gift.url,
          itemId: item.id, // Добавляем ID карточки
        };
      }
    });

    console.log(
      "Final slots:",
      slots.filter((s) => s !== null)
    );
    return slots;
  }, [craftTableData]);

  const {
    slots,
    draggedSlot,
    isAnimating,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
  } = useGameBoard(initialSlots);

  // Обработчик клика на карточку для выбора или двойного клика для удаления
  const handleCardClick = (index: number) => {
    const slot = slots[index];
    if (!slot || !slot.itemId) return;

    const currentTime = Date.now();
    const lastClick = lastClickTime[slot.itemId] || 0;
    const timeDiff = currentTime - lastClick;

    // Двойной клик (менее 300ms между кликами)
    if (timeDiff < 300) {
      // Убираем карточку из выбранных если она была выбрана
      setSelectedCards((prev) => prev.filter((id) => id !== slot.itemId));
      // Удаляем карточку с крафт-таблицы
      handleRemoveItem(slot.itemId);
      // Сбрасываем время последнего клика
      setLastClickTime((prev) => {
        const newTimes = { ...prev };
        delete newTimes[slot.itemId!];
        return newTimes;
      });
      return;
    }

    // Обновляем время последнего клика
    setLastClickTime((prev) => ({
      ...prev,
      [slot.itemId!]: currentTime,
    }));

    // Одиночный клик - выбор карточки для крафта
    // Если уже выбраны 2 карточки, сбрасываем
    if (selectedCards.length >= 2) {
      setSelectedCards([slot.itemId]);
      return;
    }

    // Если карточка уже выбрана, убираем её
    if (selectedCards.includes(slot.itemId)) {
      setSelectedCards(selectedCards.filter((id) => id !== slot.itemId));
      return;
    }

    // Добавляем карточку к выбранным
    const newSelected = [...selectedCards, slot.itemId];
    setSelectedCards(newSelected);

    // Если выбраны 2 карточки, запускаем крафт
    if (newSelected.length === 2) {
      handleCraft(newSelected[0], newSelected[1]);
    }
  };

  // Функция удаления карточки с крафт-таблицы
  const handleRemoveItem = (itemId: string) => {
    if (!selectedGiftId) return;
    removeItemMutation
      .mutateAsync({ craftItemId: itemId, giftId: selectedGiftId })
      .then(() => {
        console.log("✅ Item removed from craft table!");
      })
      .catch((error: any) => {
        console.error("❌ Failed to remove item:", error);
        onActionMessage?.(
          error.response?.data?.message || t("gameBoardUi.removeFailed")
        );
      });
  };

  // Функция крафта с мгновенным обновлением UI
  const handleCraft = (item1Id: string, item2Id: string) => {
    if (!selectedGiftId) return;
    setSelectedCards([]);

    craftMutation
      .mutateAsync({ item1Id, item2Id, giftId: selectedGiftId })
      .then(() => {
        console.log("✅ Craft successful!");
      })
      .catch((error: any) => {
        console.error("❌ Craft failed:", error);
        const raw =
          (error?.response?.data?.message as string) ||
          t("gameBoardUi.craftFailed");
        const en =
          /level|different|must be the same|same type/i.test(String(raw));
        onActionMessage?.(
          en
            ? t("gameBoardUi.diffLevelsNotAllowed")
            : raw
        );
      });
  };

  const showLoader =
    !!selectedGiftId && (isLoading || (isFetching && !craftTableData));

  if (showLoader) {
    return (
      <div className="relative z-20">
        <GameBoardContainer theme={theme}>
          <div className="flex items-center justify-center h-64">
            <Loader2 className="w-8 h-8 animate-spin text-yellow-500" />
          </div>
        </GameBoardContainer>
      </div>
    );
  }

  return (
    <div className="relative z-20">
      <GameBoardContainer theme={theme}>
        <GameGrid>
          {slots.map((slot, index) => (
            <div
              key={index}
              className="relative touch-none"
              onTouchStart={(e) => handleTouchStart(index, e)}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              onClick={() => handleCardClick(index)}
            >
              {slot ? (
                <div className="relative">
                  <GameSlot
                    level={slot.level}
                    lottieUrl={slot.lottieUrl}
                    isDragged={draggedSlot === index}
                    isAnimating={isAnimating}
                  />
                  {/* Индикатор выбранной карточки */}
                  {slot.itemId && selectedCards.includes(slot.itemId) && (
                    <div className="absolute inset-0 border-4 border-green-400 rounded-2xl pointer-events-none animate-pulse" />
                  )}
                </div>
              ) : (
                <EmptySlot index={index} theme={theme} />
              )}
            </div>
          ))}
        </GameGrid>
      </GameBoardContainer>
    </div>
  );
}
