import { LucideIcon } from "lucide-react";

interface MenuItemProps {
  icon: LucideIcon;
  label: string;
  onClick: () => void;
}

export function MenuItem({ icon: Icon, label, onClick }: MenuItemProps) {
  return (
    <button
      onClick={onClick}
      className="w-full p-4 rounded-xl flex items-center justify-between transition-all duration-300 hover:scale-[1.02]"
      style={{
        backgroundColor: "#9390A5",
      }}
    >
      <div className="flex items-center gap-3">
        <Icon className="w-5 h-5 text-black" />
        <span className="font-black text-black">{label}</span>
      </div>
    </button>
  );
}
