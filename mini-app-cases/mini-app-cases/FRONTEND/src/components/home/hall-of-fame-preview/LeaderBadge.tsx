import { Crown, Award } from "lucide-react";

interface LeaderBadgeProps {
  position: number;
  color: string;
}

export function LeaderBadge({ position, color }: LeaderBadgeProps) {
  return (
    <div
      className="flex items-center justify-center w-10 h-10 rounded-xl shadow-lg transition-all duration-500 group-hover:scale-110 group-hover:rotate-6"
      style={{
        backgroundColor: color,
      }}
    >
      {position === 1 ? (
        <Crown className="w-5 h-5 text-white" />
      ) : (
        <Award className="w-5 h-5 text-white" />
      )}
    </div>
  );
}
