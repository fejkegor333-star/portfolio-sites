import { useI18n } from "@/i18n/I18nContext";

export function MarketInfo() {
  return (
    <div
      className="mt-8 p-5 rounded-2xl text-sm"
      style={{
        backgroundColor: "var(--surface)",
        color: "var(--text-secondary)",
      }}
    >
      <p className="font-bold mb-3 text-base" style={{ color: "var(--text)" }}>
        Правила рынка
      </p>
      <div className="space-y-3 text-xs">
        <p className="font-bold" style={{ color: "var(--text)" }}>
          Покупка и продажа карт
        </p>
        <ul className="space-y-1 ml-4 list-disc">
          <li>Продажа доступна только для карт уровня L5 и выше</li>
          <li>Каждая карта может участвовать в продаже только один раз</li>
          <li>После покупки карта получает статус неторгуемой (NT)</li>
          <li>Цена карт фиксирована и определяется системой</li>
          <li>Карты со статусом NT (неторгуемые) не могут быть выставлены на продажу</li>
        </ul>
        <p className="font-bold mt-4" style={{ color: "var(--text)" }}>
          Обмен карт
        </p>
        <ul className="space-y-1 ml-4 list-disc">
          <li>Целевая карта: Epic, уровень L1–L10</li>
          <li>Тип карты определяется случайно (1 из 3)</li>
          <li>Можно использовать только Common/Rare, уровни L1–L4</li>
          <li>Допускаются только торгуемые карты</li>
          <li>Полученная карта становится неторгуемой (NT); излишек стоимости не компенсируется</li>
        </ul>
      </div>
    </div>
  );
}
