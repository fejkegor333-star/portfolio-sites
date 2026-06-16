interface GameGridProps {
  children: React.ReactNode;
}

/** Расстояние между ячейками 4×4 — тем же классом пользуются «Выбор подарка» и встроенный инвентарь крафта */
export const CRAFT_GRID_INTER_CELL_GAP_CLASS = "gap-3";

export function GameGrid({ children }: GameGridProps) {
  return (
    <div
      className={`grid ${CRAFT_GRID_INTER_CELL_GAP_CLASS} aspect-square`}
      style={{
        gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
      }}
    >
      {children}
    </div>
  );
}
