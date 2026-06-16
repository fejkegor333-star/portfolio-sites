import { Trophy } from "lucide-react";

interface CategoryBadgeProps {
  categoryName: string;
  color: string;
}

export function CategoryBadge({ categoryName, color }: CategoryBadgeProps) {
  return (
    <div
      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-black text-white shadow-lg transition-all duration-300 group-hover:scale-105"
      style={{
        backgroundColor: color,
      }}
    >
      <Trophy className="w-3 h-3" />
      <span>{categoryName}</span>
    </div>
  );
}
