"use client";

import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  appModalOverlayRgb,
  appModalPanelStyle,
} from "@/components/ui/appModalTheme";

export function HallOfFameRulesPanel({ onClose }: { onClose: () => void }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  if (!mounted || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 flex items-end sm:items-center justify-center p-0 sm:p-4 font-['Montserrat']"
      style={{
        backgroundColor: appModalOverlayRgb,
        zIndex: 200,
      }}
      onClick={onClose}
      role="presentation"
    >
      <div
        className="relative w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl p-5 max-h-[85vh] flex flex-col border border-black/15 shadow-2xl"
        style={{
          ...appModalPanelStyle,
          boxShadow:
            "0 20px 50px rgba(0,0,0,0.2), 0 0 0 1px rgba(0,0,0,0.06), inset 0 1px 0 rgba(251, 191, 36, 0.35)",
        }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-labelledby="hof-rules-title"
      >
        <button
          type="button"
          className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full flex items-center justify-center bg-black/10 hover:bg-black/15 transition-colors border border-black/10 sm:top-4 sm:right-4"
          aria-label="Закрыть"
          onClick={onClose}
        >
          <X className="w-4 h-4 text-black" />
        </button>

        <div className="relative pr-10 mb-2 shrink-0">
          <h3
            id="hof-rules-title"
            className="text-base font-black text-black flex items-center gap-2"
          >
            Правила Зала Славы MergeVerse
          </h3>
        </div>
        <div
          className="h-0.5 w-full rounded-full mb-3 shrink-0"
          style={{
            backgroundColor: "#F7D250",
            boxShadow: "0 0 8px rgba(247, 210, 80, 0.45)",
          }}
        />

        <div className="min-h-0 flex-1 overflow-y-auto pr-1 -mr-0.5 overscroll-contain touch-pan-y">
          <div className="text-sm text-black/85 leading-relaxed space-y-4">
            <section className="space-y-2">
              <h4 className="font-black text-black">1. Общие правила</h4>
              <ul className="list-disc pl-5 space-y-1">
                <li>
                  Зал Славы — это раздел платформы MergeVerse, в котором
                  фиксируются достижения пользователей.
                </li>
                <li>
                  В Зал Славы автоматически добавляются пользователи, чьи карты
                  уровня L10 показали результат в событиях платформы.
                </li>
                <li>
                  Участие пользователя не требует дополнительных действий после
                  выполнения условий.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h4 className="font-black text-black">2. Сезоны и категории</h4>
              <ul className="list-disc pl-5 space-y-1">
                <li>Зал Славы формируется по сезонам длительностью 6 месяцев.</li>
                <li>
                  Каждый сезон учитывается отдельно, результаты не переносятся.
                </li>
                <li>
                  В каждом сезоне учитываются категории: Common, Rare, Epic,
                  Legendary, Mythic.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h4 className="font-black text-black">3. Условия участия</h4>
              <ul className="list-disc pl-5 space-y-1">
                <li>
                  В зачёт учитываются только результаты, достигнутые в рамках
                  текущего сезона.
                </li>
                <li>
                  Для формирования категории требуется не менее 5 пользователей
                  с результатами.
                </li>
                <li>
                  Если условие не выполнено, категория считается несформированной.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h4 className="font-black text-black">4. Определение лидера</h4>
              <ul className="list-disc pl-5 space-y-1">
                <li>В каждой категории определяется один лидер сезона.</li>
                <li>
                  Лидером становится пользователь с наибольшим количеством
                  результатов.
                </li>
                <li>
                  При равенстве учитывается общий результат пользователя во всех
                  категориях.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h4 className="font-black text-black">5. Вознаграждение</h4>
              <ul className="list-disc pl-5 space-y-1">
                <li>Лидер категории получает цифровой объект соответствующей категории.</li>
                <li>Возможно получение внутриигрового баланса вместо объекта.</li>
                <li>Начисление производится после завершения сезона.</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h4 className="font-black text-black">6. Дополнительные положения</h4>
              <ul className="list-disc pl-5 space-y-1">
                <li>Результаты пользователей фиксируются системой.</li>
                <li>История достижений сохраняется и доступна для просмотра.</li>
                <li>
                  Администрация оставляет за собой право корректировки данных в
                  случае технических ошибок.
                </li>
              </ul>
            </section>
          </div>
        </div>

        <div className="mt-4 shrink-0 border-t border-black/10 pt-4">
          <button
            type="button"
            className="w-full py-2.5 rounded-xl font-black text-sm bg-[#F7D250] text-black border-2 border-black/15 shadow-sm"
            onClick={onClose}
          >
            Понятно
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
