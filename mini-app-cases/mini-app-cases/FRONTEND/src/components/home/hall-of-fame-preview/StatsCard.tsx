import { Trophy } from "lucide-react";

interface StatsCardProps {
  winsCount: number;
  color: string;
}

export function StatsCard({ winsCount, color }: StatsCardProps) {
  return (
    <div
      className="rounded-xl p-2.5 shadow-inner w-full"
      style={{
        backgroundColor: `${color}15`,
        border: `2px solid ${color}30`,
      }}
    >
      <div className="flex flex-col items-center justify-center text-center">
        <p className="text-[9px] text-gray-600 font-semibold mb-1.5">
          Побед в категории
        </p>
        <div className="flex items-baseline gap-1 mb-1.5">
          <span
            className="text-2xl font-black transition-all duration-300 group-hover:scale-110"
            style={{
              color: color,
            }}
          >
            {winsCount}
          </span>
          <span className="text-sm text-gray-500 font-bold">побед</span>
        </div>
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:rotate-12"
          style={{
            backgroundColor: color,
          }}
        >
          <Trophy className="w-5 h-5 text-white" />
        </div>
      </div>
    </div>
  );
}
