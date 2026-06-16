interface TopLeaderIndicatorProps {
  isTopLeader: boolean;
}

export function TopLeaderIndicator({ isTopLeader }: TopLeaderIndicatorProps) {
  if (!isTopLeader) return null;

  return (
    <div className="flex flex-col items-center gap-0.5">
      <span className="px-2.5 py-1 rounded-full bg-yellow-400 text-yellow-900 text-[10px] font-black shadow-lg">
        🏆 #1 ЛИДЕР
      </span>
      <span className="text-[10px] text-gray-500 font-medium">
        Текущий цикл
      </span>
    </div>
  );
}
