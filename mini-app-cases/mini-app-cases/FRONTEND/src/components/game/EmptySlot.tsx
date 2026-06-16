interface EmptySlotProps {
  index: number;
  theme: "light" | "dark";
}

export function EmptySlot({ index, theme }: EmptySlotProps) {
  return (
    <div
      className="rounded-2xl flex items-center justify-center transition-all duration-300 backdrop-blur-sm aspect-square"
      style={{
        backgroundColor: "#ffffff",
        border: "2px solid #F9DD6C",
        boxShadow: "0 4px 20px rgba(247, 210, 80, 0.2)",
      }}
    ></div>
  );
}
