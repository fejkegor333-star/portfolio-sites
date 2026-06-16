import { GiftCard } from "../GiftCard";

interface GameSlotProps {
  level: number;
  lottieUrl: string;
  isDragged: boolean;
  isAnimating: boolean;
}

export function GameSlot({
  level,
  lottieUrl,
  isDragged,
  isAnimating,
}: GameSlotProps) {
  return (
    <div
      className={`relative w-full aspect-square transition-all duration-300 ease-out ${
        isDragged ? "opacity-70 z-50" : "opacity-100"
      } ${isAnimating ? "scale-95" : "scale-100"}`}
    >
      <GiftCard level={level} lottieUrl={lottieUrl} />
    </div>
  );
}
