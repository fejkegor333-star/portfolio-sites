"use client";

import { useEffect, useState } from "react";
import Lottie from "lottie-react";

interface StatsHeaderProps {
  title: string;
}

export function StatsHeader({ title }: StatsHeaderProps) {
  const [iconAnimation, setIconAnimation] = useState<any>(null);

  useEffect(() => {
    fetch(
      "https://cdn.changes.tg/gifts/models/Signet%20Ring/lottie/Citrine.json"
    )
      .then((res) => res.json())
      .then((data) => setIconAnimation(data))
      .catch((err) => console.error("Failed to load icon animation:", err));
  }, []);

  return (
    <div className="flex items-center justify-between relative z-10">
      <div className="flex items-center gap-4 w-full">
        <div className="transition-all duration-300 w-full group-hover:translate-x-1">
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-2">
              {iconAnimation && (
                <div className="w-8 h-8">
                  <Lottie
                    animationData={iconAnimation}
                    loop={true}
                    style={{ width: "100%", height: "100%" }}
                  />
                </div>
              )}
              <h3 className="xxs:text-lg xs:text-2xl font-black text-black transition-all duration-300">
                {title}
              </h3>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
