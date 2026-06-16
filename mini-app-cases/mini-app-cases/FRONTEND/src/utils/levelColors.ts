// Цвета кружка уровня: 0=серый, 1=зелёный, 2-9=градиент, 10=красный
export const getLevelBadgeColor = (level: number): string => {
  if (level === 0) return "#9CA3AF"; // серый (gray-400)
  if (level === 1) return "#10B981"; // зелёный (green-500)
  if (level === 2) return "#34D399"; // светло-зелёный (green-400)
  if (level === 3) return "#84CC16"; // лаймовый (lime-500)
  if (level === 4) return "#EAB308"; // жёлтый (yellow-500)
  if (level === 5) return "#F59E0B"; // янтарный (amber-500)
  if (level === 6) return "#F97316"; // оранжевый (orange-500)
  if (level === 7) return "#FB923C"; // светло-оранжевый (orange-400)
  if (level === 8) return "#F87171"; // светло-красный (red-400)
  if (level === 9) return "#EF4444"; // красный (red-500)
  if (level >= 10) return "#DC2626"; // тёмно-красный (red-600)
  return "#10B981"; // default зелёный
};

// Tailwind классы для уровней (если нужны)
export const getLevelBadgeClass = (level: number): string => {
  if (level === 0) return "bg-gray-400";
  if (level === 1) return "bg-green-500";
  if (level === 2) return "bg-green-400";
  if (level === 3) return "bg-lime-500";
  if (level === 4) return "bg-yellow-500";
  if (level === 5) return "bg-amber-500";
  if (level === 6) return "bg-orange-500";
  if (level === 7) return "bg-orange-400";
  if (level === 8) return "bg-red-400";
  if (level === 9) return "bg-red-500";
  if (level >= 10) return "bg-red-600";
  return "bg-green-500";
};
