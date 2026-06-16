"use client";

import {
  useEffect,
  useState,
  useRef,
  memo,
  type KeyboardEvent,
} from "react";
import dynamic from "next/dynamic";
import type { Gift } from "@/data/gifts";
import { levelBadgeBackground } from "@/utils/levelBadgeTheme";

// Динамический импорт lottie-react для уменьшения начального бандла
const Lottie = dynamic(() => import("lottie-react"), {
  ssr: false,
  loading: () => null,
});

// Кэш для загруженных анимаций
const animationCache = new Map<string, any>();

// Кэш для промисов загрузки (избегаем дублирования запросов)
const loadingPromises = new Map<string, Promise<any>>();

// Функция для загрузки анимации с кэшированием
async function loadAnimation(url: string): Promise<any> {
  // Проверяем кэш
  if (animationCache.has(url)) {
    return animationCache.get(url);
  }

  // Проверяем, не загружается ли уже
  if (loadingPromises.has(url)) {
    return loadingPromises.get(url);
  }

  // Создаём промис загрузки
  const loadPromise = fetch(url)
    .then((res) => {
      if (!res.ok) throw new Error(`Failed to fetch: ${res.status}`);
      return res.json();
    })
    .then((data) => {
      animationCache.set(url, data);
      loadingPromises.delete(url);
      return data;
    })
    .catch((err) => {
      loadingPromises.delete(url);
      console.error(`Failed to load Lottie animation from ${url}:`, err);
      throw err;
    });

  loadingPromises.set(url, loadPromise);
  return loadPromise;
}

interface OptimizedLottieProps {
  lottieUrl: string;
  loop?: boolean;
  autoplay?: boolean;
  className?: string;
  style?: React.CSSProperties;
  fallback?: React.ReactNode;
  onLoad?: () => void;
  onError?: () => void;
  // Настройки производительности
  quality?: "low" | "medium" | "high"; // Влияет на renderer
  lazy?: boolean; // Ленивая загрузка при появлении в viewport
  /**
   * contain — целиком в рамке (meet).
   * cover — заполнить ширину и высоту контейнера, лишнее обрезается (slice).
   */
  objectFit?: "contain" | "cover";
}

function OptimizedLottieComponent({
  lottieUrl,
  loop = false,
  autoplay = true,
  className,
  style,
  fallback,
  onLoad,
  onError,
  quality = "medium",
  lazy = true,
  objectFit = "contain",
}: OptimizedLottieProps) {
  const [animationData, setAnimationData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [isInView, setIsInView] = useState(!lazy);
  const containerRef = useRef<HTMLDivElement>(null);

  // Intersection Observer для ленивой загрузки
  useEffect(() => {
    if (!lazy) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsInView(true);
            observer.disconnect();
          }
        });
      },
      {
        rootMargin: "50px", // Начинаем загрузку немного раньше
        threshold: 0.01,
      }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, [lazy]);

  // Загрузка анимации
  useEffect(() => {
    if (!isInView) return;

    let mounted = true;

    loadAnimation(lottieUrl)
      .then((data) => {
        if (mounted) {
          setAnimationData(data);
          setLoading(false);
          onLoad?.();
        }
      })
      .catch(() => {
        if (mounted) {
          setError(true);
          setLoading(false);
          onError?.();
        }
      });

    return () => {
      mounted = false;
    };
  }, [lottieUrl, isInView, onLoad, onError]);

  // Настройки рендерера в зависимости от качества
  const getRendererSettings = () => {
    const baseSettings = {
      preserveAspectRatio:
        objectFit === "cover" ? "xMidYMid slice" : "xMidYMid meet",
    };

    switch (quality) {
      case "low":
        return {
          ...baseSettings,
          progressiveLoad: true,
          hideOnTransparent: true,
        };
      case "high":
        return {
          ...baseSettings,
          clearCanvas: true,
        };
      default:
        return baseSettings;
    }
  };

  // Показываем fallback во время загрузки или ошибки
  if (loading || error || !animationData) {
    return (
      <div ref={containerRef} className={className} style={style}>
        {fallback || null}
      </div>
    );
  }

  return (
    <div ref={containerRef} className={className} style={style}>
      <Lottie
        animationData={animationData}
        loop={loop}
        autoplay={autoplay}
        style={{ width: "100%", height: "100%" }}
        rendererSettings={getRendererSettings()}
      />
    </div>
  );
}

// Мемоизированная версия компонента
export const OptimizedLottie = memo(OptimizedLottieComponent);

// Функция для предзагрузки анимаций
export function prefetchLottieAnimation(url: string): Promise<any> {
  return loadAnimation(url);
}

// Функция для очистки кэша (если нужно)
export function clearLottieCache(url?: string): void {
  if (url) {
    animationCache.delete(url);
  } else {
    animationCache.clear();
  }
}

export type GiftLottieTileGift = Pick<Gift, "color" | "lottieUrl" | "emoji">;

/** Рамка плитки по редкости — как «Обмен» → «Доступные карты». */
export const GIFT_RARITY_BORDER_COLORS: Record<string, string> = {
  COMMON: "#10b981",
  RARE: "#3b82f6",
  EPIC: "#8b5cf6",
  LEGENDARY: "#f59e0b",
  MYTHIC: "#ef4444",
};

export function giftBorderColorFromRarity(rarity: string): string {
  return GIFT_RARITY_BORDER_COLORS[rarity.toUpperCase()] ?? "#94a3b8";
}

type GiftLottieTileProps = {
  gift: GiftLottieTileGift;
  onClick?: () => void;
  /** По умолчанию считается торгуемой; если false — рендерим как NT (серый фон). */
  isTradeable?: boolean;
  /** Показать бейдж угла (например «L10» или 0 → «L0»). Без пропа — бейджа нет. */
  levelBadge?: string | number;
  /** Количество в стаке (если больше 1). Позиция и цвет — см. quantityBadgePlacement / quantityBadgeTone */
  quantityBadge?: number;
  quantityBadgePlacement?: "bottom-left" | "top-left";
  /** «green» — зелёный бейдж (как «Доступные карты» на обмене) */
  quantityBadgeTone?: "default" | "green";
  /** Показать бейдж количества даже при 1 (нужно для некоторых списков) */
  showQuantityWhenOne?: boolean;
  /** Подпись снизу поверх превью (например цена), не перехватывает клики */
  bottomCaption?: string;
  /** Меньший hover-scale — для плотных сеток (инвентарь крафта), чтобы плитки не наезжали */
  subtleHover?: boolean;
  /** false — грузить Lottie сразу (горизонтальный скролл / первая плитка в WebView) */
  lottieLazy?: boolean;
  className?: string;
  /** Подложка внутри рамки; по умолчанию лёгкий серый. */
  tileBackgroundColor?: string;
};

/**
 * Плитка подарка: единый вид с вкладкой «Обмен» → «Доступные карты»
 * (уровень справа сверху, количество — зелёный бейдж слева сверху при >1).
 */
export function GiftLottieTile({
  gift,
  onClick,
  isTradeable,
  levelBadge,
  quantityBadge,
  quantityBadgePlacement = "top-left",
  quantityBadgeTone = "green",
  showQuantityWhenOne = false,
  bottomCaption,
  subtleHover = false,
  lottieLazy = true,
  className = "",
  tileBackgroundColor,
}: GiftLottieTileProps) {
  const interactive = Boolean(onClick);
  const nonTradeable = isTradeable === false;
  const levelLabel =
    levelBadge === undefined || levelBadge === null
      ? null
      : typeof levelBadge === "number"
        ? `L${levelBadge}`
        : String(levelBadge).trim() === ""
          ? null
          : String(levelBadge);

  return (
    <div
      role={interactive ? "button" : undefined}
      tabIndex={interactive ? 0 : undefined}
      onClick={onClick}
      onKeyDown={
        interactive
          ? (e: KeyboardEvent) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick?.();
              }
            }
          : undefined
      }
      className={`shrink-0 xxs:w-20 xxs:h-20 xs:w-24 xs:h-24 sm:w-32 sm:h-32 md:w-36 md:h-36 rounded-xl border-4 flex items-center justify-center relative isolate overflow-hidden transition-all group snap-start outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-0 ${
        subtleHover ? "hover:scale-[1.02]" : "hover:scale-105"
      } ${interactive ? "cursor-pointer" : ""} ${className}`}
      style={{
        backgroundColor: nonTradeable
          ? "rgba(209, 213, 219, 0.95)"
          : (tileBackgroundColor ?? "rgba(0, 0, 0, 0.05)"),
        borderColor: nonTradeable ? "#9ca3af" : gift.color,
        boxShadow: nonTradeable
          ? "0 0 18px rgba(107, 114, 128, 0.28)"
          : `0 0 20px ${gift.color}30`,
      }}
    >
      {/* Анимация в отдельном слое ниже бейджей: canvas/SVG Lottie иначе часто «перекрывает» их в WebView */}
      <div
        className={`absolute inset-0 z-0 overflow-hidden rounded-[0.65rem] pointer-events-none transition-transform ${
          subtleHover ? "group-hover:scale-105" : "group-hover:scale-110"
        }`}
        aria-hidden
        style={{
          filter: nonTradeable ? "grayscale(1) saturate(0) contrast(0.95)" : undefined,
          opacity: nonTradeable ? 0.85 : 1,
        }}
      >
        <OptimizedLottie
          lottieUrl={gift.lottieUrl}
          loop={false}
          lazy={lottieLazy}
          className="absolute inset-0 z-0 h-full w-full pointer-events-none"
          quality="medium"
          fallback={
            <div className="flex h-full w-full items-center justify-center xxs:text-xl xs:text-2xl sm:text-4xl md:text-5xl">
              {gift.emoji}
            </div>
          }
        />
        <div
          className="absolute inset-0 z-[1] rounded-[0.65rem] opacity-0 group-hover:opacity-30 transition-opacity duration-300 pointer-events-none"
          style={{
            background: nonTradeable
              ? "radial-gradient(circle at center, rgba(107,114,128,0.35) 0%, transparent 72%)"
              : `radial-gradient(circle at center, ${gift.color}40 0%, transparent 70%)`,
          }}
        />
      </div>
      {bottomCaption ? (
        <div
          className="absolute bottom-0 left-0 right-0 z-[5] px-0.5 pb-1 pt-3 text-center pointer-events-none"
          style={{
            background:
              "linear-gradient(to top, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.5) 45%, transparent 100%)",
          }}
        >
          <span
            className="inline-block max-w-full truncate xxs:text-[9px] xs:text-[10px] sm:text-xs font-black font-mono tabular-nums tracking-tight text-[#F7D250]"
            style={{
              textShadow: "0 1px 2px rgba(0,0,0,0.9), 0 0 8px rgba(0,0,0,0.5)",
            }}
          >
            {bottomCaption}
          </span>
        </div>
      ) : null}
      <div
        className="pointer-events-none absolute inset-0 z-[50] overflow-visible"
        style={{ transform: "translateZ(0)" }}
      >
        {levelLabel ? (
          <div
            className="absolute xxs:top-0.5 xxs:right-0.5 xs:top-1 xs:right-1 flex min-h-[1.25rem] min-w-[1.25rem] xs:min-h-6 xs:min-w-6 sm:min-h-8 sm:min-w-8 md:min-h-10 md:min-w-10 items-center justify-center rounded-full xxs:px-1 xxs:text-[9px] xs:text-[10px] sm:text-xs md:text-sm font-black border-2 leading-none shadow-sm"
            style={{
              backgroundColor: levelBadgeBackground(levelLabel),
              color: "#000000",
              borderColor: gift.color,
              boxShadow: `0 0 0 1px rgba(0,0,0,0.12), 0 2px 8px ${gift.color}55`,
            }}
          >
            {levelLabel}
          </div>
        ) : null}
        {quantityBadge != null &&
        (quantityBadge > 1 || (showQuantityWhenOne && quantityBadge === 1)) ? (
          <div
            className={`absolute z-[51] xxs:min-w-[18px] px-1 rounded-md xxs:text-[9px] xs:text-[10px] font-black border-2 leading-none py-0.5 ${
              quantityBadgePlacement === "top-left"
                ? "xxs:top-0.5 xxs:left-0.5 xs:top-1 xs:left-1"
                : "xxs:bottom-0.5 xxs:left-0.5 xs:bottom-1 xs:left-1"
            }`}
            style={
              quantityBadgeTone === "green"
                ? {
                    backgroundColor: "rgba(220, 252, 231, 0.98)",
                    color: "#166534",
                    borderColor: "#22c55e",
                  }
                : {
                    backgroundColor: "rgba(0,0,0,0.75)",
                    color: "#F7D250",
                    borderColor: gift.color,
                  }
            }
          >
            ×{quantityBadge}
          </div>
        ) : null}
      </div>
    </div>
  );
}
