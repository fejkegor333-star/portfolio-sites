import type { CSSProperties } from "react";

/** Единый стиль модалок приложения (как «Механика коллекционирования»). */
export const appModalPanelStyle: CSSProperties = {
  background:
    "linear-gradient(165deg, #e8e4f0 0%, #d4d0dc 50%, #c4c0d0 100%)",
};

/**
 * Панель уведомлений «карты в инвентаре» — тот же серо-лавандовый оттенок, что блок крафта (#9390A5).
 */
export const appModalInventoryPanelStyle: CSSProperties = {
  background:
    "linear-gradient(165deg, #9a97ab 0%, #9390A5 48%, #7f7d8e 100%)",
};

export const appModalOverlayRgb = "rgba(0, 0, 0, 0.65)";
