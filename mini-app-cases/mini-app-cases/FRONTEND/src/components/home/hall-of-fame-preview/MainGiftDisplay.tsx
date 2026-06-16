import Lottie from "lottie-react";
import { useEffect, useState } from "react";
import type { GiftWin } from "./LeaderCard";

interface MainGiftDisplayProps {
  gift: GiftWin;
}

export function MainGiftDisplay({ gift }: MainGiftDisplayProps) {
  const [lottieData, setLottieData] = useState<unknown>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const url = gift.giftLottieUrl?.trim();
    if (!url) {
      setLottieData(null);
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    setLottieData(null);

    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(String(res.status));
        return res.json();
      })
      .then((data) => {
        if (!cancelled) {
          setLottieData(data);
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLottieData(null);
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [gift.giftLottieUrl, gift.giftId]);

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat("ru-RU", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(date);
  };

  return (
    <div className="flex-1 flex items-center justify-center w-full min-h-0">
      <div className="relative rounded-xl overflow-hidden transition-all duration-500 group-hover:scale-[1.05] group-hover:rotate-1 w-full bg-white">
        <div className="relative z-10">
          <div
            className="xxs:w-14 xs:w-16 xxs:h-14 xs:h-16 rounded-2xl mx-auto flex items-center justify-center xxs:mb-0.5 xs:mb-1 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-12 relative overflow-hidden border-[3px] bg-white"
            style={{ borderColor: gift.giftColor }}
          >
            {isLoading && (
              <div className="xxs:text-[8px] xs:text-[9px] text-[#6b7280] font-bold animate-pulse">
                Загрузка...
              </div>
            )}
            {!isLoading && lottieData ? (
              <div className="w-full h-full rounded-xl overflow-hidden">
                <Lottie
                  animationData={lottieData}
                  loop={false}
                  autoplay={true}
                  style={{
                    width: "100%",
                    height: "100%",
                    borderRadius: "0.75rem",
                  }}
                />
              </div>
            ) : !isLoading ? (
              <div className="xxs:text-xl xs:text-2xl animate-bounce">🎁</div>
            ) : null}
          </div>
          <p className="xxs:text-[8px] xs:text-[9px] text-black font-semibold text-center">
            {formatDate(gift.winDate)}
          </p>
        </div>
      </div>
    </div>
  );
}
