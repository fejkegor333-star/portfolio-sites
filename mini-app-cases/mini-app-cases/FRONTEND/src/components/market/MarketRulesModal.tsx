"use client";

import { X } from "lucide-react";
import {
  appModalOverlayRgb,
  appModalPanelStyle,
} from "@/components/ui/appModalTheme";

interface MarketRulesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function MarketRulesModal({ isOpen, onClose }: MarketRulesModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 font-['Montserrat']"
      style={{ backgroundColor: appModalOverlayRgb }}
      onClick={onClose}
      role="presentation"
    >
      <div
        className="relative flex w-full max-w-md max-h-[min(88vh,640px)] flex-col rounded-2xl border border-black/15 p-5 shadow-2xl"
        style={{
          ...appModalPanelStyle,
          boxShadow:
            "0 20px 50px rgba(0,0,0,0.2), 0 0 0 1px rgba(0,0,0,0.06), inset 0 1px 0 rgba(251, 191, 36, 0.35)",
        }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-labelledby="market-rules-title"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full flex items-center justify-center bg-black/10 hover:bg-black/15 transition-colors border border-black/10"
          aria-label="Закрыть"
        >
          <X className="w-4 h-4 text-black" />
        </button>

        <h2
          id="market-rules-title"
          className="text-base font-black text-black pr-10 mb-2 leading-snug"
        >
          Правила рынка MergeVerse
        </h2>
        <div
          className="h-0.5 w-full rounded-full mb-3 shrink-0"
          style={{
            backgroundColor: "#F7D250",
            boxShadow: "0 0 8px rgba(247, 210, 80, 0.45)",
          }}
        />

        <div className="min-h-0 flex-1 overflow-y-auto pr-1 -mr-0.5">
          <div className="space-y-4 text-sm text-black/90 leading-snug">
            <section className="space-y-2">
              <h3 className="font-black text-black">1. Общие положения</h3>
              <p>
                Рынок — это внутренняя система платформы MergeVerse,
                предназначенная для работы с паками и картами.
              </p>
              <p>В рамках рынка пользователь может:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Покупать паки</li>
                <li>Покупать и продавать карты</li>
                <li>Обменивать карты на более ценные</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h3 className="font-black text-black">2. Покупка паков</h3>
              <div className="overflow-x-auto rounded-lg border border-black/10">
                <table className="w-full text-[12px]">
                  <thead>
                    <tr className="bg-black/[0.06]">
                      <th className="text-left p-2 font-black">Тип пака</th>
                      <th className="text-left p-2 font-black">Доступность</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ["Common Pack", "Доступен для покупки"],
                      ["Rare Pack", "Доступен для покупки"],
                      ["Epic Pack", "Доступен для покупки"],
                      ["Legendary Pack", "Доступен для покупки"],
                    ].map(([type, availability]) => (
                      <tr key={type} className="border-t border-black/8">
                        <td className="p-2 font-semibold">{type}</td>
                        <td className="p-2">{availability}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p>
                Паки продаются только платформой и не могут быть переданы или
                перепроданы другим пользователям. За каждые 10 купленных паков
                выдается бонусный пак соответствующей категории.
              </p>
            </section>

            <section className="space-y-2">
              <h3 className="font-black text-black">
                3. Покупка и продажа карт
              </h3>
              <ul className="list-disc pl-5 space-y-1">
                <li>Продажа доступна только для карт уровня L5 и выше</li>
                <li>Каждая карта может участвовать в продаже только один раз</li>
                <li>После покупки карта получает статус неторгуемой (NT)</li>
                <li>Цена карт фиксирована и определяется системой</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h3 className="font-black text-black">4. Ограничения</h3>
              <p>
                Карты со статусом NT (неторгуемые) не могут быть выставлены на
                продажу.
              </p>
            </section>

            <section className="space-y-2">
              <h3 className="font-black text-black">5. Обмен карт</h3>
              <p className="font-bold text-black">Параметры обмена:</p>
              <div className="overflow-x-auto rounded-lg border border-black/10">
                <table className="w-full text-[12px]">
                  <tbody>
                    {[
                      ["Целевая карта", "Epic, уровень L1–L10"],
                      ["Тип карты", "Определяется случайно (1 из 3)"],
                      [
                        "Требование",
                        "Суммарная стоимость вложенных карт ≥ стоимости целевой карты",
                      ],
                    ].map(([k, v]) => (
                      <tr key={k} className="border-t border-black/8">
                        <td className="p-2 font-black bg-black/[0.03] w-44">
                          {k}
                        </td>
                        <td className="p-2">{v}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="font-bold text-black">Ограничения обмена:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Можно использовать только карты редкостей Common и Rare</li>
                <li>Допустимые уровни: L1–L4</li>
                <li>Допускаются только торгуемые карты</li>
              </ul>

              <p className="font-bold text-black">Результат обмена:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Все вложенные карты списываются</li>
                <li>Полученная карта становится неторгуемой (NT)</li>
                <li>Излишек стоимости не компенсируется</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h3 className="font-black text-black">
                6. Дополнительная информация
              </h3>
              <ul className="list-disc pl-5 space-y-1">
                <li>Рынок является инструментом ускорения прогресса</li>
                <li>Рекомендуется использовать рынок стратегически</li>
                <li>Платформа может изменять параметры рынка</li>
              </ul>
            </section>
          </div>
        </div>

        <div className="mt-4 shrink-0 border-t border-black/10 pt-4">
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
