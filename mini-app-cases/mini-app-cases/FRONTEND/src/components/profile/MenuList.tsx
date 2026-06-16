import { MenuItem } from "./MenuItem";

interface MenuListProps {
  items: Array<{
    icon: any;
    label: string;
    onClick: () => void;
  }>;
}

export function MenuList({ items }: MenuListProps) {
  return (
    <div className="space-y-2">
      {items.map((item, index) => (
        <MenuItem
          key={index}
          icon={item.icon}
          label={item.label}
          onClick={item.onClick}
        />
      ))}
    </div>
  );
}
