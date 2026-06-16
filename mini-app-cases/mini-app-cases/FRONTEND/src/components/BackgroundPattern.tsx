"use client";

import { useTheme } from "@/contexts/ThemeContext";

const IMAGES = [
  "/eye_01.png",
  "/eye_03.png",
  "/eye.png",
  "/helmet_01.png",
  "/helmet_03.png",
  "/helmet.png",
  "/pepe_01.png",
  "/pepe_02.png",
  "/pepe_03.png",
  "/pepe.png",
  "/box.png",
  "/box_01.png",
  "/box_02.png",
];

export function BackgroundPattern() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  // Generate positions with minimum distance check
  const generateItems = () => {
    const positions: Array<{
      x: number;
      y: number;
      rotation: number;
      scale: number;
      image: string;
    }> = [];
    const minDistance = 10; // Еще меньше минимальное расстояние между элементами в процентах

    let attempts = 0;
    const maxAttempts = 800;

    while (positions.length < 60 && attempts < maxAttempts) {
      attempts++;
      const seed = positions.length * 9301 + 49297 + attempts;

      const x = ((seed * 7919) % 10000) / 100; // 0-100% без отступов
      const y = ((seed * 6971) % 10000) / 100; // 0-100% без отступов

      // Проверка минимального расстояния до других элементов
      const tooClose = positions.some((pos) => {
        const dx = pos.x - x;
        const dy = pos.y - y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        return distance < minDistance;
      });

      if (!tooClose) {
        const rotation = ((seed * 5923) % 360) - 180;
        const scale = 0.3 + ((seed * 4817) % 500) / 1000;
        const imageIndex = seed % IMAGES.length;

        positions.push({
          x,
          y,
          rotation,
          scale,
          image: IMAGES[imageIndex],
        });
      }
    }

    return positions;
  };

  const items = generateItems();

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden"
      style={{
        zIndex: -1,
        opacity: isDark ? 0.08 : 0.07,
      }}
    >
      {items.map((item, index) => (
        <div
          key={index}
          className="absolute"
          style={{
            left: `${item.x}%`,
            top: `${item.y}%`,
            transform: `translate(-50%, -50%) rotate(${item.rotation}deg) scale(${item.scale})`,
          }}
        >
          <img
            src={item.image}
            alt=""
            width={100}
            height={100}
            className="select-none"
            draggable={false}
          />
        </div>
      ))}
    </div>
  );
}
