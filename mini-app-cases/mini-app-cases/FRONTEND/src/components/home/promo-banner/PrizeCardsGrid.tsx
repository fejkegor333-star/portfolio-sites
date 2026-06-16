import { PrizeCard } from "./PrizeCard";

interface PrizeCardsGridProps {
  lottieData1: any;
  lottieData2: any;
  lottieData3: any;
}

const CARD_CONFIGS = [
  {
    level: 1,
    borderColor: "#FCD34D",
    backgroundColor: "#FCD34D",
    rotation: "rotate(-3deg)",
    scale: 1,
    sparkles: {
      positions: [{ top: "4px", left: "4px" }],
      animate: false,
    },
  },
  {
    level: 2,
    borderColor: "#B91C1C",
    backgroundColor: "#B91C1C",
    rotation: "rotate(1deg)",
    scale: 1.05,
    sparkles: {
      positions: [
        { top: "2px", left: "4px" },
        { bottom: "4px", right: "2px" },
      ],
      animate: true,
    },
  },
  {
    level: 3,
    borderColor: "#5B21B6",
    backgroundColor: "#5B21B6",
    rotation: "rotate(4deg)",
    scale: 1,
    sparkles: {
      positions: [
        { top: "4px", left: "4px" },
        { bottom: "4px", right: "4px" },
      ],
      animate: false,
    },
  },
];

export function PrizeCardsGrid({
  lottieData1,
  lottieData2,
  lottieData3,
}: PrizeCardsGridProps) {
  const lottieDataArray = [lottieData1, lottieData2, lottieData3];

  return (
    <div className="flex gap-4">
      {CARD_CONFIGS.map((config, index) => (
        <PrizeCard
          key={config.level}
          lottieData={lottieDataArray[index]}
          {...config}
        />
      ))}
    </div>
  );
}
