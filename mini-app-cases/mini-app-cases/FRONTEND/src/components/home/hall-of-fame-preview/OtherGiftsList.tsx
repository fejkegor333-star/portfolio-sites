import { GiftWin } from "./LeaderCard";

interface OtherGiftsListProps {
  gifts: GiftWin[];
}

export function OtherGiftsList({ gifts }: OtherGiftsListProps) {
  if (!gifts || gifts.length === 0) {
    return null;
  }

  return (
    <div className="w-full shrink-0">
      <p className="text-[9px] text-[#6b7280] font-bold uppercase tracking-wider mb-1 flex items-center justify-center gap-1">
        <span className="text-xs">🎁</span>
        Другие
      </p>
      <div className="flex gap-1 flex-wrap justify-center">
        {gifts.slice(0, 2).map((gift, index) => (
          <div
            key={gift.giftId}
            className="flex items-center gap-1 px-1.5 py-0.5 rounded-lg text-[9px] font-bold transition-all duration-300 hover:scale-110"
            style={{
              background: "linear-gradient(135deg, #ffffff 0%, #ffffff 100%)",
              border: "1.5px solid rgba(0,0,0,0.12)",
              color: "#1a1a1a",
              animation: `fadeInUp 0.5s ease-out ${index * 0.1}s both`,
            }}
          >
            <span className="truncate max-w-[50px]">{gift.giftName}</span>
            <span className="px-1 py-0.5 rounded bg-[#F7D250] text-white font-black text-[8px]">
              ×{gift.winsCount}
            </span>
          </div>
        ))}
        {gifts.length > 2 && (
          <div
            className="px-1.5 py-0.5 rounded-lg text-[9px] font-bold transition-all duration-300 hover:scale-110"
            style={{
              background: "linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)",
              color: "#6b7280",
              border: "1.5px solid #d1d5db",
            }}
          >
            +{gifts.length - 2}
          </div>
        )}
      </div>

      {/* Добавляем keyframes для анимации */}
      <style jsx>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}
