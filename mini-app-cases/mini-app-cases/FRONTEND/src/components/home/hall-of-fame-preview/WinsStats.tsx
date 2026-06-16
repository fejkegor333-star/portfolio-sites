interface WinsStatsProps {
  totalWins: number;
  isFirstPlace?: boolean;
}

export function WinsStats({ totalWins, isFirstPlace = false }: WinsStatsProps) {
  const bgColor = isFirstPlace ? "#FFD700" : "#F7D250";

  return (
    <div
      className="w-full rounded-xl px-2.5 py-1.5 relative overflow-hidden group/stats shrink-0"
      style={{
        background: isFirstPlace
          ? "linear-gradient(135deg, #FFD700 0%, #FFA500 100%)"
          : bgColor,
        boxShadow: isFirstPlace ? "0 4px 16px rgba(255, 215, 0, 0.5)" : "none",
      }}
    >
      <div className="absolute inset-0 bg-linear-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover/stats:translate-x-full transition-transform duration-1000" />
      <div className="relative z-10 flex items-center justify-center gap-2">
        <p className="font-black text-white text-sm tracking-wider">Побед</p>
        <p className="text-base font-black text-white">{totalWins}</p>
      </div>
    </div>
  );
}
