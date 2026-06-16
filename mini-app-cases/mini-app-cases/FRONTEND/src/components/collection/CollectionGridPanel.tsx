"use client";

import React, { useMemo } from "react";
import { Loader2 } from "lucide-react";
import { LottieIcon } from "@/components/onboarding/LottieIcon";
import { COLLECTION_LEVELS } from "@/data/collectionTz";

export type CollectionGridGift = {
  id: string;
  name: string;
  rarity: string;
  url: string;
};

function cellKey(giftId: string, level: string) {
  return `${giftId}|${level}`;
}

export function CollectionGridPanel({
  giftsOrdered,
  unlockedSet,
  loading,
}: {
  giftsOrdered: CollectionGridGift[];
  unlockedSet: Set<string>;
  loading: boolean;
}) {
  const columnComplete = useMemo(() => {
    const m = new Map<string, boolean>();
    for (const level of COLLECTION_LEVELS) {
      m.set(
        level,
        giftsOrdered.length > 0 &&
          giftsOrdered.every((g) => unlockedSet.has(cellKey(g.id, level)))
      );
    }
    return m;
  }, [giftsOrdered, unlockedSet]);

  const rowComplete = useMemo(() => {
    const m = new Map<string, boolean>();
    for (const g of giftsOrdered) {
      m.set(
        g.id,
        COLLECTION_LEVELS.every((level) =>
          unlockedSet.has(cellKey(g.id, level))
        )
      );
    }
    return m;
  }, [giftsOrdered, unlockedSet]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
      </div>
    );
  }

  if (giftsOrdered.length === 0) {
    return (
      <p className="text-sm text-center text-black/60 py-8">
        Не удалось загрузить список подарков для сетки.
      </p>
    );
  }

  const levelCount = COLLECTION_LEVELS.length;

  return (
    <div className="w-full max-w-full min-w-0 pb-2">
      <div className="w-full max-w-full min-w-0 py-0.5">
        <div
          className="w-full max-w-full min-w-0 rounded-2xl border border-black/10 p-1 sm:p-1.5 md:p-2 box-border shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]"
          style={{
            backgroundColor: "#9390A5",
          }}
        >
          <div
            className="grid w-full min-w-0 gap-0.5 sm:gap-1"
            style={{
              gridTemplateColumns: `minmax(0, 2rem) repeat(${levelCount}, minmax(0, 1fr))`,
              gridTemplateRows: `auto repeat(${giftsOrdered.length}, auto)`,
            }}
          >
            <div />
            {COLLECTION_LEVELS.map((level) => {
              const done = columnComplete.get(level) ?? false;
              return (
                <div
                  key={`h-${level}`}
                  className={`flex items-end justify-center pb-0.5 text-[6px] xs:text-[7px] sm:text-[8px] font-black tracking-tight leading-none min-w-0 rounded-t ${
                    done
                      ? "text-amber-950 bg-amber-300 border border-amber-500/45"
                      : "text-black/40 bg-black/[0.05] border border-black/10"
                  }`}
                  title={level}
                >
                  {level}
                </div>
              );
            })}

            {giftsOrdered.map((g) => {
              const rowDone = rowComplete.get(g.id) ?? false;
              return (
              <React.Fragment key={g.id}>
                <div
                  className={[
                    "flex items-center justify-center pr-px min-w-0 rounded-[3px] sm:rounded-md transition-colors duration-300 overflow-hidden",
                    rowDone
                      ? "z-[2] border border-amber-500/55 bg-amber-200/90 opacity-100"
                      : "opacity-95 border border-transparent",
                  ].join(" ")}
                  title={g.name}
                >
                  <LottieIcon
                    size={18}
                    animationUrl={g.url}
                    fallbackIcon={
                      <span className="text-[7px] sm:text-[9px] font-black text-black/45 leading-none">
                        {g.name.slice(0, 2)}
                      </span>
                    }
                  />
                </div>
                {COLLECTION_LEVELS.map((level) => {
                  const on = unlockedSet.has(cellKey(g.id, level));
                  const colDone = columnComplete.get(level) ?? false;
                  const lineHighlight = colDone || rowDone;
                  return (
                    <div
                      key={`${g.id}-${level}`}
                      className={[
                        "relative aspect-square min-h-0 min-w-0 rounded-[3px] sm:rounded-md flex items-stretch justify-stretch transition-colors duration-300 overflow-hidden p-0",
                        lineHighlight
                          ? "z-[2] border border-amber-500/55 bg-amber-200/90"
                          : on
                            ? "z-[1] border border-[#9a8f7e] bg-[#c9bfb0]"
                            : "border border-[#8f8474] bg-[#b5aa9c]",
                      ].join(" ")}
                      title={`${g.name} ${level}${on ? " — в коллекции" : ""}`}
                    >
                      <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
                        {on ? (
                          <div className="w-[135%] h-[135%] flex items-center justify-center shrink-0">
                            <LottieIcon
                              size={40}
                              animationUrl={g.url}
                              fallbackIcon={
                                <span className="text-lg">🎁</span>
                              }
                              loop={false}
                              autoplay={false}
                            />
                          </div>
                        ) : (
                          <span className="text-[8px] text-black/20 font-bold">
                            ·
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </React.Fragment>
            );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
