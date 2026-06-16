import { LeaderCardHeader } from "./LeaderCardHeader";
import { MainGiftDisplay } from "./MainGiftDisplay";

// Данные о выигрыше конкретного подарка
export interface GiftWin {
  giftId: string;
  giftName: string;
  giftRarity: string;
  giftColor: string;
  giftLottieUrl: string;
  winDate: Date;
  winsCount: number; // Сколько раз выигрывал именно этот подарок
}

// Данные лидера с историей выигрышей
export interface LeaderCardData {
  userId: string;
  userName: string;
  /** Явный URL аватара; иначе генерируется в шапке карточки */
  avatarUrl?: string;
  // Основной (последний) выигранный подарок
  mainGift: GiftWin;
  // Все другие выигранные подарки (если есть)
  otherGifts?: GiftWin[];
  // Общее количество побед
  totalWins: number;
}

interface LeaderCardProps {
  leader: LeaderCardData;
  onClick: () => void;
}

// Определяем цвет обводки по редкости
function getRarityColor(rarity: string): string {
  const rarityColors: Record<string, string> = {
    common: "#10b981", // 🟢 Зеленый
    rare: "#3b82f6", // 🔵 Синий
    epic: "#a855f7", // 🟣 Фиолетовый (более яркий пурпурный)
    legendary: "#eab308", // 🟡 Золотой/Желтый (более насыщенный)
    mythic: "#dc2626", // 🔴 Красный (более глубокий)
  };
  return rarityColors[rarity.toLowerCase()] || "#F7D250";
}

export function LeaderCard({ leader, onClick }: LeaderCardProps) {
  const rarityColor = getRarityColor(leader.mainGift.giftRarity);
  const grayColor = "#9390A5";

  return (
    <div
      className="group relative shrink-0 xxs:w-[120px] xs:w-[160px] sm:w-[150px] xxs:h-[170px] xs:h-[200px] sm:h-[220px] rounded-2xl transition-all duration-500 hover:scale-[1.03] cursor-pointer overflow-hidden snap-center snap-always flex flex-col"
      style={{
        backgroundColor: "#ffffff",
        border: `2px solid ${grayColor}`,
      }}
      onClick={onClick}
    >
      <div className="relative z-10 flex flex-col items-center text-center h-full justify-between xxs:gap-1 xs:gap-1.5">
        <LeaderCardHeader
          userName={leader.userName}
          avatarUrl={leader.avatarUrl}
          rarityColor={grayColor}
          category={leader.mainGift.giftRarity}
          categoryColor={rarityColor}
        />
        <MainGiftDisplay gift={leader.mainGift} />
      </div>
    </div>
  );
}
