import { ShoppingBag } from "lucide-react";
import { useI18n } from "@/i18n/I18nContext";

export function ShopHeader() {
  const { t } = useI18n();
  return (
    <div className="mb-6">
      <h1
        className="text-3xl font-bold mb-2 flex items-center gap-3"
        style={{ color: "var(--text)" }}
      >
        <ShoppingBag className="w-8 h-8" style={{ color: "#667eea" }} />
        {t("shopUi.title")}
      </h1>
      <p style={{ color: "var(--text-secondary)" }} className="text-sm">
        {t("shopUi.subtitle")}
      </p>
    </div>
  );
}
