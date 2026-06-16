interface PaginationDotsProps {
  leaders: Array<{ categoryColor: string }>;
  activeIndex?: number;
}

export function PaginationDots({
  leaders,
  activeIndex = 0,
}: PaginationDotsProps) {
  return (
    <div className="flex justify-center gap-2 mt-4">
      {leaders.map((leader, index) => (
        <div
          key={index}
          className="transition-all duration-300"
          style={{
            width: index === activeIndex ? "24px" : "8px",
            height: "8px",
            borderRadius: "999px",
            backgroundColor:
              index === activeIndex ? leader.categoryColor : "#d1d5db",
          }}
        />
      ))}
    </div>
  );
}
