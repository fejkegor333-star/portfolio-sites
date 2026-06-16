/** Тот же серо-лавандовый фон, что у блока «Выбор подарка» на крафте */
export const CRAFT_BOARD_PANEL_BG = "#9390A5";

interface GameBoardContainerProps {
  theme: "light" | "dark";
  children: React.ReactNode;
}

export function GameBoardContainer({
  theme,
  children,
}: GameBoardContainerProps) {
  return (
    <div
      className="rounded-3xl p-5 shadow-2xl transition-all duration-300"
      style={{
        backgroundColor: CRAFT_BOARD_PANEL_BG,
        boxShadow: "0 20px 60px rgba(147, 144, 165, 0.4)",
      }}
    >
      {children}
    </div>
  );
}
