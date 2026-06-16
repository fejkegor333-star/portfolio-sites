"use client";

import React from "react";
import { X } from "lucide-react";
import {
  appModalOverlayRgb,
  appModalPanelStyle,
} from "@/components/ui/appModalTheme";

interface GiveawayRulesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function GiveawayRulesModal({
  isOpen,
  onClose,
}: GiveawayRulesModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 flex items-center justify-center p-4 font-['Montserrat']"
      style={{ backgroundColor: appModalOverlayRgb, zIndex: 150 }}
      onClick={onClose}
      role="presentation"
    >
      <div
        className="relative flex w-full max-w-md max-h-[min(88vh,640px)] flex-col rounded-2xl border border-black/15 shadow-2xl"
        style={{
          ...appModalPanelStyle,
          boxShadow:
            "0 20px 50px rgba(0,0,0,0.2), 0 0 0 1px rgba(0,0,0,0.06), inset 0 1px 0 rgba(251, 191, 36, 0.35)",
        }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
      >
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-black/10 p-3 pr-12">
          <div className="flex items-center gap-2 min-w-0">
            <h2 className="text-base font-black text-black leading-tight">
              Правила игровых событий MergeVerse
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center bg-black/10 hover:bg-black/15 transition-colors border border-black/10"
            aria-label="Закрыть"
          >
            <X className="w-4 h-4 text-black" />
          </button>
        </div>
        <div className="shrink-0 px-3">
          <div
            className="h-0.5 w-full rounded-full"
            style={{
              backgroundColor: "#F7D250",
              boxShadow: "0 0 8px rgba(247, 210, 80, 0.45)",
            }}
          />
        </div>

        {/* Content */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain touch-pan-y p-3 space-y-3 text-black text-[12px] leading-relaxed">
          <section className="space-y-1">
            <h3 className="font-black text-black">1. Общие условия участия</h3>
            <p>
              На платформе MergeVerse ежемесячно проводится серия из 20 игровых
              событий — отдельно по каждой категории цифровых объектов.
            </p>
            <p>
              Для участия пользователь размещает карту уровня L10 соответствующей
              категории.
            </p>
            <p>Количество размещаемых карт L10 не ограничено.</p>
            <p>
              Пользователь может участвовать одновременно во всех доступных
              событиях.
            </p>
          </section>

          <section className="space-y-1">
            <h3 className="font-black text-black">2. Период проведения</h3>
            <p>Каждое событие начинается в 00:01 UTC 2 числа текущего месяца.</p>
            <p>
              Завершение события происходит в 00:01 UTC 1 числа следующего месяца.
            </p>
            <p>
              С 1 по 2 число проводится обработка результатов и начисление
              вознаграждений.
            </p>
          </section>

          <section className="space-y-1">
            <h3 className="font-black text-black">3. Условия формирования события</h3>
            <p>
              Минимальное количество размещённых карт L10 для формирования события
              — 30.
            </p>
            <p>
              Если в событии участвует менее 30 карт L10, событие считается
              несформированным.
            </p>
            <p>В этом случае все размещённые карты возвращаются владельцам.</p>
          </section>

          <section className="space-y-1">
            <h3 className="font-black text-black">4. Механика определения результатов</h3>
            <p>
              Результаты формируются системой на основе алгоритма случайного выбора
              среди всех размещённых карт L10.
            </p>
            <p>Количество вознаграждений зависит от общего количества карт:</p>
            <ul className="list-disc pl-5 space-y-0.5">
              <li>30 карт — 1 вознаграждение</li>
              <li>60 карт — 2 вознаграждения</li>
              <li>90 карт — 3 вознаграждения</li>
              <li>120 карт — 4 вознаграждения</li>
              <li>
                Каждые последующие +30 карт увеличивают количество вознаграждений
                на 1 (до максимума 10).
              </li>
            </ul>
            <p>
              Один пользователь может получить не более одного вознаграждения в
              рамках одного события.
            </p>
          </section>

          <section className="space-y-1">
            <h3 className="font-black text-black">5. Обработка карт после завершения</h3>
            <p>
              Все карты L10, размещённые в событии, списываются системой после его
              завершения.
            </p>
            <p>
              Исключение: если событие не сформировано — карты возвращаются
              пользователям.
            </p>
          </section>

          <section className="space-y-1">
            <h3 className="font-black text-black">6. Вознаграждение</h3>
            <p>
              Пользователь, чья карта выбрана системой, получает цифровой объект
              соответствующей категории.
            </p>
            <p>Начисление производится после завершения события.</p>
          </section>

          <section className="space-y-1">
            <h3 className="font-black text-black">7. Компенсация за участие</h3>
            <p>
              Пользователи, чьи карты не были выбраны системой, получают
              компенсацию за каждую карту L10.
            </p>
            <p>Компенсация начисляется в виде паков по категориям:</p>
            <ul className="list-disc pl-5 space-y-0.5">
              <li>Common — 3 пакa категории Common</li>
              <li>Rare — 4 пакa категории Rare</li>
              <li>Epic — 6 паков категории Epic</li>
              <li>Legendary — 3 пакa категории Legendary</li>
              <li>Mythic — 12 паков категории Legendary</li>
            </ul>
          </section>

          <section className="space-y-1">
            <h3 className="font-black text-black">8. Прозрачность и ограничения</h3>
            <ul className="list-disc pl-5 space-y-0.5">
              <li>Все действия фиксируются системой.</li>
              <li>Одна и та же карта не может участвовать повторно.</li>
              <li>Внешнее влияние на результаты исключено.</li>
              <li>В случае технических ошибок система может пересчитать результаты.</li>
            </ul>
          </section>

          <section className="space-y-1">
            <h3 className="font-black text-black">9. Заключительные положения</h3>
            <ul className="list-disc pl-5 space-y-0.5">
              <li>Участие является добровольным.</li>
              <li>Размещение карты L10 означает полное согласие с настоящими правилами.</li>
              <li>
                Платформа оставляет за собой право обновлять правила для улучшения
                работы системы.
              </li>
            </ul>
          </section>
        </div>

        {/* Footer */}
        <div className="shrink-0 border-t border-black/10 p-3">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-xl font-black text-sm bg-[#F7D250] text-black border-2 border-black/15 shadow-sm"
          >
            Понятно
          </button>
        </div>
      </div>
    </div>
  );
}
