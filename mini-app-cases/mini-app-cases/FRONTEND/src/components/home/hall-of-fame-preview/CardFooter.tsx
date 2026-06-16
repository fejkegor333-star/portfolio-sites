import { Calendar } from "lucide-react";

export function CardFooter() {
  return (
    <div className="mt-4 flex items-center gap-2 text-xs text-gray-400 font-medium">
      <Calendar className="w-4 h-4" />
      <span>Обновлено сегодня</span>
    </div>
  );
}
