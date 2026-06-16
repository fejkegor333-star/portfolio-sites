"use client";

import type { CollectionSeasonInfo } from "@/lib/api";

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="text-sm font-black text-black mt-5 first:mt-0 mb-2">
      {children}
    </h3>
  );
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="text-xs text-black/85 space-y-1.5 list-disc pl-4 leading-relaxed">
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  );
}

export function CollectionMechanicsPanel({
  seasonInfo,
  hideProgressSummary,
}: {
  seasonInfo: CollectionSeasonInfo | null | undefined;
  /** Не показывать блок с прогрессом (если прогресс уже на странице) */
  hideProgressSummary?: boolean;
}) {
  const unlocked = seasonInfo?.unlockedCount ?? 0;
  const total = seasonInfo?.totalCells ?? 200;
  const pct = total > 0 ? Math.min(100, (unlocked / total) * 100) : 0;

  return (
    <div className="w-full text-black">
      <h2 className="text-base font-black text-black mb-1">
        Правила коллекции MergeVerse
      </h2>

      <SectionTitle>1. Общие положения</SectionTitle>
      <p className="text-xs text-black/85 leading-relaxed mb-2">
        Коллекция представляет собой систему прогресса, состоящую из 20 типов карт
        и 10 уровней (всего 200 ячеек). Цель пользователя — заполнение ячеек путём
        получения карт различных типов и уровней.
      </p>

      <SectionTitle>2. Получение карт</SectionTitle>
      <BulletList items={["Паки (платные и бесплатные)", "Крафт", "Обмен", "Операции на рынке"]} />

      <SectionTitle>3. Учёт прогресса</SectionTitle>
      <BulletList
        items={[
          "Каждая карта активирует одну уникальную ячейку коллекции.",
          "Повторное получение одной и той же карты не увеличивает прогресс.",
          "Карты учитываются в коллекции даже после продажи, обмена или использования в крафте.",
        ]}
      />

      <SectionTitle>4. Награды за прогресс (кредиты)</SectionTitle>
      <p className="text-xs text-black/75 mb-2 font-bold">Вертикали (один уровень по всем типам карт):</p>
      <div className="overflow-x-auto rounded-lg border border-black/10 mb-3">
        <table className="w-full text-[11px]">
          <thead>
            <tr className="bg-black/[0.06]">
              <th className="text-left p-2 font-black">Уровень</th>
              <th className="text-right p-2 font-black">Вознаграждение</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["L1", "0.6"],
              ["L2", "1.2"],
              ["L3", "2.3"],
              ["L4", "4.6"],
              ["L5", "9.3"],
              ["L6", "18.6"],
              ["L7", "37.3"],
              ["L8", "74.6"],
              ["L9", "149.2"],
              ["L10", "298.3"],
            ].map(([lvl, v]) => (
              <tr key={lvl} className="border-t border-black/8">
                <td className="p-2 font-semibold">{lvl}</td>
                <td className="p-2 text-right tabular-nums font-mono">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-black/75 mb-2 font-bold">Горизонтали (все уровни одного типа карты):</p>
      <div className="overflow-x-auto rounded-lg border border-black/10">
        <table className="w-full text-[10px] min-w-[340px]">
          <thead>
            <tr className="bg-black/[0.06]">
              <th className="text-left p-1.5 font-black">Тип карты</th>
              <th className="text-right p-1.5 font-black">Вознаграждение</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["Sharp Tongue (Common)", "1.7"],
              ["Westside Sign (Common)", "1.7"],
              ["Scared Cat (Common)", "1.7"],
              ["Genie Lamp (Common)", "1.7"],
              ["Bonded Ring (Common)", "1.7"],
              ["Gem Signet (Common)", "1.7"],
              ["Magic Potion (Common)", "1.7"],
              ["Ion Gem (Rare)", "3.4"],
              ["Mini Oscar (Rare)", "3.4"],
              ["Perfume Bottle (Rare)", "3.4"],
              ["Loot Bag (Rare)", "3.4"],
              ["Astral Shard (Rare)", "3.4"],
              ["Artisan Brick (Rare)", "3.4"],
              ["Nail Bracelet (Rare)", "3.4"],
              ["Heroic Helmet (Epic)", "9.9"],
              ["Mighty Arm (Epic)", "9.9"],
              ["Precious Peach (Epic)", "9.9"],
              ["Durov’s Cap (Legendary)", "36.3"],
              ["Heart Locket (Legendary)", "36.3"],
              ["Plush Pepe (Mythic)", "160.1"],
            ].map(([name, v]) => (
              <tr key={name} className="border-t border-black/8">
                <td className="p-1.5 font-semibold">{name}</td>
                <td className="p-1.5 text-right tabular-nums font-mono">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-black/75 mt-3 font-bold">Полное заполнение коллекции:</p>
      <div className="overflow-x-auto rounded-lg border border-black/10 mt-2">
        <table className="w-full text-[11px]">
          <thead>
            <tr className="bg-black/[0.06]">
              <th className="text-left p-2 font-black">Условие</th>
              <th className="text-left p-2 font-black">Вознаграждение</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-t border-black/8">
              <td className="p-2 font-semibold">Все 200 ячеек</td>
              <td className="p-2">450 на внутренний баланс + 22.5 бонус рефереру</td>
            </tr>
          </tbody>
        </table>
      </div>

      <SectionTitle>5. Периодичность</SectionTitle>
      <BulletList
        items={[
          "Текущий цикл завершается 1 числа каждого месяца в 20:00 UTC.",
          "Новый цикл начинается 2 числа каждого месяца в 00:01 UTC.",
        ]}
      />

      <SectionTitle>6. Начисление вознаграждений</SectionTitle>
      <BulletList
        items={[
          "Вознаграждения начисляются автоматически на внутренний баланс пользователя.",
          "Если закрывается несколько линий одновременно — вознаграждения суммируются.",
        ]}
      />

      <SectionTitle>7. Дополнительные условия</SectionTitle>
      <BulletList
        items={[
          "Прогресс сохраняется до конца текущего цикла",
          "Операции с картами не влияют на уже активированные ячейки",
          "Платформа может обновлять правила для будущих циклов",
        ]}
      />
    </div>
  );
}
