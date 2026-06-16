import Lottie from "lottie-react";
import { Sparkles } from "lucide-react";

interface PrizeCardProps {
  lottieData: any;
  level: number;
  borderColor: string;
  backgroundColor?: string;
  rotation: string;
  scale?: number;
  sparkles?: {
    positions: Array<{
      top?: string;
      left?: string;
      bottom?: string;
      right?: string;
    }>;
    animate?: boolean;
  };
}

export function PrizeCard({
  lottieData,
  level,
  borderColor,
  backgroundColor = "#F7D250",
  rotation,
  scale = 1,
  sparkles,
}: PrizeCardProps) {
  const transform = scale > 1 ? `${rotation} scale(${scale})` : rotation;

  return (
    <div className="relative" style={{ zIndex: scale > 1 ? 10 : 1 }}>
      <div
        className="xxs:w-[63px] xs:w-[72px] xxs:h-[63px] xs:h-[72px] rounded-2xl flex items-center justify-center overflow-hidden transition-all duration-300"
        style={{
          backgroundColor: "#ffffff",
          border: `3px solid ${borderColor}`,
          transform,
        }}
      >
        {lottieData ? (
          <Lottie
            animationData={lottieData}
            loop={true}
            autoplay={true}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
            }}
            rendererSettings={{
              preserveAspectRatio: "xMidYMid meet",
            }}
          />
        ) : (
          <div className="xxs:w-8 xs:w-10 xxs:h-8 xs:h-10 bg-gray-200 rounded-lg animate-pulse" />
        )}
      </div>
    </div>
  );
}
