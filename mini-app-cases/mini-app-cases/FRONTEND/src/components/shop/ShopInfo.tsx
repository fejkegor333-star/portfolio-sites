import { useI18n } from "@/i18n/I18nContext";

export function ShopInfo() {
  const { t } = useI18n();
  return (
    <div
      className="mt-8 p-4 rounded-xl text-sm"
      style={{
        backgroundColor: "var(--surface)",
        color: "var(--text-secondary)",
      }}
    >
      <p className="font-semibold mb-2" style={{ color: "var(--text)" }}>
        ℹ️ {t("shopInfoUi.title")}
      </p>
      <ul className="space-y-1 text-xs">
        <li>{t("shopInfoUi.li1")}</li>
        <li>{t("shopInfoUi.li2")}</li>
        <li>{t("shopInfoUi.li3")}</li>
      </ul>
    </div>
  );
}
