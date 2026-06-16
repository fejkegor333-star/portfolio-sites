"use client";

import type { ReactNode } from "react";
import { X } from "lucide-react";
import { useI18n } from "@/i18n/I18nContext";
import {
  appModalOverlayRgb,
  appModalInventoryPanelStyle,
  appModalPanelStyle,
} from "@/components/ui/appModalTheme";

type DialogTone = "info" | "success" | "error";

interface MarketDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Пусто — блок с текстом не рендерится (только заголовок и children) */
  message?: string;
  /** Между заголовком и текстом (например превью подарка) */
  children?: ReactNode;
  tone?: DialogTone;
  /** Если задано — показываем вторую кнопку и вызываем при подтверждении */
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm?: () => void;
  /** Подпись единственной кнопки (без режима подтверждения), по умолчанию OK */
  closeLabel?: string;
  /** Скрыть заголовок (остаётся только контент и текст) */
  hideTitle?: boolean;
  /** Только кнопка подтверждения на всю ширину (без «Отмена») */
  hideCancel?: boolean;
  /** Ширина панели: tailwind-классы, напр. max-w-lg для длинного контента */
  maxWidthClass?: string;
  /** Выравнивание блока children (превью — по центру, длинный текст — слева) */
  contentAlign?: "start" | "center";
  /** Серая панель как у крафта — для «карты в инвентаре» и т.п. */
  panelVariant?: "default" | "inventory";
}

const toneAccent: Record<DialogTone, string> = {
  info: "rgba(251, 191, 36, 0.35)",
  success: "rgba(52, 211, 153, 0.35)",
  error: "rgba(248, 113, 113, 0.35)",
};

export function MarketDialog({
  open,
  onClose,
  title,
  message,
  children,
  tone = "info",
  confirmLabel,
  cancelLabel,
  onConfirm,
  closeLabel,
  hideTitle = false,
  hideCancel = false,
  maxWidthClass = "max-w-sm",
  contentAlign = "center",
  panelVariant = "default",
}: MarketDialogProps) {
  if (!open) return null;

  const { t } = useI18n();
  const resolvedCancelLabel = cancelLabel ?? t("common.cancel");
  const resolvedCloseLabel = closeLabel ?? t("common.ok");

  const isConfirm = Boolean(onConfirm && confirmLabel);
  const panelBase =
    panelVariant === "inventory"
      ? appModalInventoryPanelStyle
      : appModalPanelStyle;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 font-['Montserrat']"
      style={{ backgroundColor: appModalOverlayRgb }}
      onClick={onClose}
      role="presentation"
    >
      <div
        className={`relative flex w-full ${maxWidthClass} max-h-[min(88vh,640px)] flex-col rounded-2xl border border-black/15 p-5 shadow-2xl`}
        style={{
          ...panelBase,
          boxShadow: `0 20px 50px rgba(0,0,0,0.2), 0 0 0 1px rgba(0,0,0,0.06), inset 0 1px 0 ${toneAccent[tone]}`,
        }}
        onClick={(e) => e.stopPropagation()}
        role="alertdialog"
        aria-labelledby={hideTitle ? undefined : "market-dialog-title"}
        aria-describedby={message ? "market-dialog-desc" : undefined}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full flex items-center justify-center bg-black/10 hover:bg-black/15 transition-colors border border-black/10"
          aria-label={t("common.close")}
        >
          <X className="w-4 h-4 text-black" />
        </button>

        {!hideTitle ? (
          <>
            <h2
              id="market-dialog-title"
              className="text-base font-black text-black pr-10 mb-2 leading-snug"
            >
              {title}
            </h2>
            <div
              className="h-0.5 w-full rounded-full mb-3 shrink-0"
              style={{
                backgroundColor: "#F7D250",
                boxShadow: "0 0 8px rgba(247, 210, 80, 0.45)",
              }}
            />
          </>
        ) : (
          <div className="pr-10 mb-1 shrink-0" aria-hidden />
        )}

        <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden pr-1 -mr-0.5">
          {children ? (
            <div
              className={`mb-3 w-full min-w-0 max-w-full ${
                contentAlign === "center"
                  ? "flex justify-center text-center"
                  : "text-left"
              }`}
            >
              {children}
            </div>
          ) : null}
          {message ? (
            <p
              id="market-dialog-desc"
              className={`text-sm font-bold text-black/90 whitespace-pre-wrap leading-snug ${
                children ? "text-center" : ""
              }`}
            >
              {message}
            </p>
          ) : null}
        </div>

        <div className="mt-4 flex shrink-0 gap-2 border-t border-black/10 pt-4">
          {isConfirm ? (
            hideCancel ? (
              <button
                type="button"
                onClick={() => onConfirm?.()}
                className="w-full py-2.5 rounded-xl font-black text-sm bg-[#F7D250] text-black border-2 border-black/15 shadow-sm"
              >
                {confirmLabel}
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-2.5 rounded-xl font-bold text-sm bg-black/10 text-black border border-black/15"
                >
                  {resolvedCancelLabel}
                </button>
                <button
                  type="button"
                  onClick={() => onConfirm?.()}
                  className="flex-1 py-2.5 rounded-xl font-black text-sm bg-[#F7D250] text-black border-2 border-black/15 shadow-sm"
                >
                  {confirmLabel}
                </button>
              </>
            )
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 rounded-xl font-black text-sm bg-[#F7D250] text-black border-2 border-black/15 shadow-sm"
            >
              {resolvedCloseLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
