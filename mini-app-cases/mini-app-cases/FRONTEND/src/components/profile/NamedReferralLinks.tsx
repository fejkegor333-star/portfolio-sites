"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useSessionReady } from "@/hooks/useAuthQuery";
import { Check, Copy, HelpCircle, Link2, Loader2, Share2, Trash2 } from "lucide-react";
import { useState } from "react";
import { SURFACE_PANEL } from "@/lib/uiSurfaceTokens";
import { useI18n } from "@/i18n/I18nContext";
import { MarketDialog } from "@/components/market/MarketDialog";

function shareReferralInTelegram(url: string, shareText: string) {
  const text = encodeURIComponent(shareText);
  const u = encodeURIComponent(url);
  const share = `https://t.me/share/url?url=${u}&text=${text}`;
  if (typeof window !== "undefined" && window.Telegram?.WebApp?.openTelegramLink) {
    window.Telegram.WebApp.openTelegramLink(share);
  } else {
    window.open(share, "_blank", "noopener,noreferrer");
  }
}

const BOT =
  process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME || "lolzdima_bot";

function miniAppUrl(slug: string) {
  return `https://t.me/${BOT}?startapp=ref_${slug}`;
}

function transliterateRuToLatin(input: string): string {
  const map: Record<string, string> = {
    а: "a",
    б: "b",
    в: "v",
    г: "g",
    д: "d",
    е: "e",
    ё: "e",
    ж: "zh",
    з: "z",
    и: "i",
    й: "y",
    к: "k",
    л: "l",
    м: "m",
    н: "n",
    о: "o",
    п: "p",
    р: "r",
    с: "s",
    т: "t",
    у: "u",
    ф: "f",
    х: "h",
    ц: "ts",
    ч: "ch",
    ш: "sh",
    щ: "sch",
    ъ: "",
    ы: "y",
    ь: "",
    э: "e",
    ю: "yu",
    я: "ya",
  };
  return input
    .split("")
    .map((char) => {
      const lower = char.toLowerCase();
      return map[lower] ?? char;
    })
    .join("");
}

function buildSlugFromLabel(label: string): string {
  const latin = transliterateRuToLatin(label.trim().toLowerCase());
  const normalized = latin
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-+/g, "-");
  const base = normalized || "ref";
  if (base.length >= 3) return base.slice(0, 32);
  return `${base}-link`.slice(0, 32);
}

export function NamedReferralLinks() {
  const { t } = useI18n();
  const sessionReady = useSessionReady();
  const qc = useQueryClient();
  const [label, setLabel] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const [rulesOpen, setRulesOpen] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["user", "referral-links"],
    queryFn: () => api.listReferralLinks(),
    enabled: sessionReady,
  });

  const create = useMutation({
    mutationFn: async (labelValue: string) => {
      const cleanLabel = labelValue.trim();
      const baseSlug = buildSlugFromLabel(cleanLabel);
      const firstTry = await api
        .createReferralLink({ slug: baseSlug, label: cleanLabel })
        .catch(() => null);
      if (firstTry) return firstTry;

      const suffix = Math.random().toString(36).slice(2, 6);
      return api.createReferralLink({
        slug: `${baseSlug.slice(0, 27)}-${suffix}`.slice(0, 32),
        label: cleanLabel,
      });
    },
    onSuccess: () => {
      setLabel("");
      qc.invalidateQueries({ queryKey: ["user", "referral-links"] });
    },
  });

  const remove = useMutation({
    mutationFn: (id: string) => api.deleteReferralLink(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["user", "referral-links"] });
    },
  });

  if (!sessionReady) return null;

  const count = data?.length ?? 0;

  return (
    <>
      <div
        className="rounded-2xl p-4 border border-black/10 shadow-sm"
        style={{ backgroundColor: SURFACE_PANEL }}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
        <Link2 className="w-5 h-5 text-[#F7D250]" strokeWidth={2.5} />
        <h3 className="text-sm font-black text-black">
          {t("referralLinksUi.title")
            .replace("{count}", String(count))
            .replace("{max}", "10")}
        </h3>
          </div>
          <button
            type="button"
            onClick={() => setRulesOpen(true)}
            className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-black/10 transition-colors shrink-0"
            aria-label="Правила реферальной системы"
          >
            <HelpCircle className="w-5 h-5 text-black" strokeWidth={3} />
          </button>
      </div>

      {count < 10 && (
        <div className="mt-2.5 space-y-2">
          <input
            placeholder={t("referralLinksUi.labelPlaceholder")}
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            autoComplete="off"
            className="w-full min-h-[44px] rounded-xl border border-black/15 bg-white px-3 py-2.5 text-black placeholder:text-black/45 outline-none focus:border-[#F7D250]/80 focus:ring-1 focus:ring-[#F7D250]/40"
            style={{ fontSize: "16px" }}
          />
          <button
            type="button"
            disabled={create.isPending || !label.trim()}
            onClick={() => create.mutate(label)}
            className="w-full rounded-xl border-2 border-black/15 bg-[#F7D250] py-2.5 text-sm font-black text-black disabled:opacity-50"
          >
            {create.isPending
              ? t("referralLinksUi.creating")
              : t("referralLinksUi.create")}
          </button>
        </div>
      )}

      {isLoading ? (
        <div className="mt-2.5 flex items-center gap-2 text-black/70 text-sm">
          <Loader2 className="w-4 h-4 animate-spin" />
          {t("common.loading")}
        </div>
      ) : (
        <ul className="mt-2.5 space-y-2">
          {(data ?? []).map((row) => {
            const url = miniAppUrl(row.slug);
            return (
              <li
                key={row.id}
                className="rounded-xl border border-black/10 p-2.5 text-xs"
                style={{ backgroundColor: "#ffffff" }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-black text-black truncate">{row.label}</div>
                    <div className="font-mono text-xs sm:text-sm break-all text-black/85 mt-1 leading-snug">
                      {url}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      className="w-8 h-8 rounded-md bg-black/10 text-black border border-black/10 inline-flex items-center justify-center"
                      onClick={async () => {
                        await navigator.clipboard.writeText(url);
                        setCopied(row.id);
                        setTimeout(() => setCopied(null), 2000);
                      }}
                      aria-label={
                        copied === row.id
                          ? t("referralLinksUi.copied")
                          : t("referralLinksUi.copy")
                      }
                      title={
                        copied === row.id
                          ? t("referralLinksUi.copied")
                          : t("referralLinksUi.copy")
                      }
                    >
                      {copied === row.id ? (
                        <Check className="w-4 h-4 text-emerald-700" strokeWidth={3} />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      className="w-8 h-8 rounded-md bg-[#F7D250]/90 text-black border border-black/10 inline-flex items-center justify-center"
                      onClick={() => shareReferralInTelegram(url, t("referralLinksUi.shareText"))}
                      aria-label={t("referralLinksUi.share")}
                      title={t("referralLinksUi.share")}
                    >
                      <Share2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      className="w-8 h-8 rounded-md bg-red-500/20 text-black border border-black/10 inline-flex items-center justify-center"
                      onClick={() => remove.mutate(row.id)}
                      disabled={remove.isPending}
                      aria-label={t("common.delete")}
                      title={t("common.delete")}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      </div>

      <MarketDialog
        open={rulesOpen}
        onClose={() => setRulesOpen(false)}
        title="Правила реферальной системы MergeVerse"
        maxWidthClass="max-w-lg"
        contentAlign="start"
        closeLabel="Понятно"
      >
        <div className="text-sm text-black/90 leading-relaxed space-y-4">
          <section className="space-y-2">
            <h3 className="font-black text-black">1. Общие положения</h3>
            <p>
              Реферальная система позволяет пользователям получать дополнительные
              вознаграждения за приглашение новых участников на платформу
              MergeVerse.
            </p>
            <p>
              Каждому пользователю предоставляется уникальная реферальная ссылка
              для приглашения других пользователей.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="font-black text-black">2. Уровни реферальной программы</h3>
            <div className="overflow-x-auto rounded-lg border border-black/10">
              <table className="w-full text-[12px]">
                <thead>
                  <tr className="bg-black/[0.06]">
                    <th className="text-left p-2 font-black">Уровень</th>
                    <th className="text-left p-2 font-black">Описание</th>
                    <th className="text-left p-2 font-black">Вознаграждение</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t border-black/8">
                    <td className="p-2 font-semibold">1 уровень</td>
                    <td className="p-2">Пользователи, приглашённые напрямую</td>
                    <td className="p-2 font-bold">4% от суммы пополнений</td>
                  </tr>
                  <tr className="border-t border-black/8">
                    <td className="p-2 font-semibold">2 уровень</td>
                    <td className="p-2">
                      Пользователи, приглашённые вашими рефералами
                    </td>
                    <td className="p-2 font-bold">2% от суммы пополнений</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section className="space-y-2">
            <h3 className="font-black text-black">3. Условия начисления</h3>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                Вознаграждение начисляется только с пополнений приглашённых
                пользователей.
              </li>
              <li>
                Начисление происходит автоматически на внутренний баланс
                (Credits).
              </li>
              <li>
                Начисленные Credits могут использоваться внутри платформы или
                выводиться с учётом комиссии.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h3 className="font-black text-black">4. Ограничения</h3>
            <ul className="list-disc pl-5 space-y-1">
              <li>Один пользователь может иметь только один аккаунт.</li>
              <li>Запрещены саморефералы и использование мультиаккаунтов.</li>
              <li>
                В случае нарушений начисленные вознаграждения могут быть
                аннулированы.
              </li>
              <li>
                Связь устанавливается только при регистрации по реферальной
                ссылке.
              </li>
              <li>Максимальное количество активных реферальных ссылок — 10.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h3 className="font-black text-black">5. Дополнительные вознаграждения</h3>
            <p>
              При полном заполнении коллекции приглашённым пользователем,
              пригласивший получает дополнительное вознаграждение 22.5 Credits.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="font-black text-black">6. Заключительные положения</h3>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                Реферальная система является дополнительным инструментом
                поощрения активности пользователей.
              </li>
              <li>Платформа может изменять условия реферальной программы.</li>
              <li>
                Использование реферальной системы означает согласие с
                настоящими правилами.
              </li>
            </ul>
          </section>
        </div>
      </MarketDialog>
    </>
  );
}
