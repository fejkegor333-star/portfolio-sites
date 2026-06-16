interface LeaderCardHeaderProps {
  userName: string;
  /** Если задан — показываем эту картинку вместо dicebear */
  avatarUrl?: string;
  userId?: string;
  rarityColor?: string;
  category?: string; // Категория редкости
  categoryColor?: string; // Цвет категории
}

// Генерируем стабильную фейковую аватарку на основе имени пользователя
function generateAvatarUrl(userName: string): string {
  const seed = userName.toLowerCase().replace(/\s/g, "");
  return `https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}&backgroundColor=F7D250`;
}

// Конвертируем hex в rgba
function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function LeaderCardHeader({
  userName,
  avatarUrl: avatarUrlProp,
  rarityColor = "#F7D250",
  category,
  categoryColor,
}: LeaderCardHeaderProps) {
  const avatarUrl = avatarUrlProp || generateAvatarUrl(userName);

  return (
    <div className="flex w-full items-center justify-center xxs:gap-0.5 xs:gap-1 xxs:p-0.5 xs:p-1 rounded-lg bg-white shrink-0">
      <div className="flex flex-col xxs:gap-0 xs:gap-0.5 items-center mt-[3px] flex-1 min-w-0">
        <div
          className="xxs:w-10 xs:w-12 xxs:h-10 xs:h-12 rounded-full overflow-hidden xxs:border xs:border-2 shrink-0"
          style={{
            borderColor: rarityColor,
          }}
        >
          <img
            src={avatarUrl}
            alt={userName}
            className="w-full h-full object-cover"
          />
        </div>
        <h4 className="font-bold xxs:text-[12px] xs:text-[14px] leading-tight text-black bg-clip-text truncate w-full text-center">
          {userName}
        </h4>
        {category && (
          <div
            className="px-2 py-0.5 mt-[2px] rounded-full text-[10px] font-black text-white"
            style={{ backgroundColor: categoryColor || rarityColor }}
          >
            {category}
          </div>
        )}
      </div>
    </div>
  );
}
