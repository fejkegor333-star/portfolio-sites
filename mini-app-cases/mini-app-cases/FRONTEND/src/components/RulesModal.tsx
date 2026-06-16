"use client";

import { MarketDialog } from "@/components/market/MarketDialog";

interface RulesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function RulesModal({ isOpen, onClose }: RulesModalProps) {
  return (
    <MarketDialog
      open={isOpen}
      onClose={onClose}
      title="Правила крафта MergeVerse"
      maxWidthClass="max-w-md"
      contentAlign="start"
      closeLabel="Понятно"
      children={
        <div className="space-y-4 text-black">
          <section className="space-y-2">
            <h3 className="text-sm font-black">1. Назначение крафта</h3>
            <p className="text-xs text-black/80 leading-relaxed">
              Крафт — это процесс объединения карт для повышения их уровня.
            </p>
            <p className="text-xs text-black/80 leading-relaxed">
              Основная цель крафта — получение карт уровня L10, участие в игровых
              событиях и развитие коллекции.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="text-sm font-black">2. Уровни карт</h3>
            <ul className="text-xs text-black/85 space-y-1.5 list-disc pl-4 leading-relaxed">
              <li>Карты имеют уровни от L0 до L10.</li>
              <li>L0 — получаются из бесплатных паков.</li>
              <li>L1 — получаются из платных паков или через крафт.</li>
              <li>L2–L10 — создаются через крафт.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h3 className="text-sm font-black">3. Правила крафта</h3>
            <p className="text-xs text-black/80 leading-relaxed">
              Для создания карты следующего уровня требуется 2 карты одинакового
              уровня и одного типа.
            </p>
            <p className="text-xs font-black text-black/90">
              Пример: L2 Plush Pepe + L2 Plush Pepe → L3 Plush Pepe.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="text-sm font-black">4. Источники получения карт</h3>
            <p className="text-xs text-black/80 leading-relaxed">
              Карты можно получить из паков, через крафт, обмен или операции на
              рынке.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="text-sm font-black">5. Торгуемость карт</h3>
            <ul className="text-xs text-black/85 space-y-1.5 list-disc pl-4 leading-relaxed">
              <li>
                Карта становится неторгуемой, если получена из бесплатного или
                компенсационного пака.
              </li>
              <li>
                Если при крафте использовалась хотя бы одна неторгуемая карта —
                результат также становится неторгуемым.
              </li>
              <li>
                Карта становится неторгуемой после покупки или обмена на рынке.
              </li>
              <li>
                Каждая карта может участвовать в рыночной операции только один
                раз.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h3 className="text-sm font-black">6. Использование крафта</h3>
            <ul className="text-xs text-black/85 space-y-1.5 list-disc pl-4 leading-relaxed">
              <li>Выберите две подходящие карты.</li>
              <li>Разместите их на поле крафта.</li>
              <li>Подтвердите объединение.</li>
            </ul>
          </section>
        </div>
      }
    />
  );
}
