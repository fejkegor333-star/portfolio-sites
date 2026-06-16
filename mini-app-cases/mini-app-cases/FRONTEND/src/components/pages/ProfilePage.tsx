"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { PersonalStats } from "@/components/profile/PersonalStats";
import {
  ReferralStatsGrid,
  ReferralHistorySection,
} from "@/components/profile/ReferralSystem";
import { CompensationClaim } from "@/components/profile/CompensationClaim";
import { NamedReferralLinks } from "@/components/profile/NamedReferralLinks";
import {
  useProfileQuery,
  useProfileActivityQuery,
  useReferralStatsQuery,
} from "@/hooks/useAuthQuery";
import { SURFACE_PANEL } from "@/lib/uiSurfaceTokens";
import { useI18n } from "@/i18n/I18nContext";
import { MarketDialog } from "@/components/market/MarketDialog";

export function ProfilePage() {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<"stats" | "referrals">("referrals");
  const [refRulesOpen, setRefRulesOpen] = useState(false);
  const { data: profileData } = useProfileQuery();
  const {
    data: referralStats,
    isLoading: referralStatsLoading,
    isError: referralStatsError,
  } = useReferralStatsQuery();

  const {
    data: activityData,
    isLoading: activityLoading,
    isError: activityError,
  } = useProfileActivityQuery();

  const personalStatsData = useMemo(() => {
    const rows = activityData?.activities ?? [];
    return rows.map((a) => ({
      id: a.id,
      date: a.at,
      type: a.type,
      details: a.details,
      amount: a.amount,
      choice: a.choice,
      giftLottieUrl: a.giftLottieUrl,
    }));
  }, [activityData]);

  return (
    <div
      className="p-4 pb-36 transition-colors duration-300 relative z-30 max-[380px]:pb-40"
      style={{ backgroundColor: "var(--bg)" }}
    >
      <div className="max-w-2xl mx-auto space-y-4 relative z-40">
        {profileData?.role === "ADMIN" ? (
          <Link
            href="/admin"
            className="block text-center py-2.5 rounded-xl font-black text-sm bg-[#F7D250] text-black border-2 border-black/10 shadow-md active:scale-[0.99] transition-transform"
          >
            {t("adminUi.title")}
          </Link>
        ) : null}

        <div
          className="rounded-2xl p-4 relative z-40 border border-black/10 shadow-sm"
          style={{ backgroundColor: SURFACE_PANEL }}
        >
          <div className="flex gap-2.5 items-center">
            <button
              type="button"
              onClick={() => setActiveTab("referrals")}
              className={`min-w-0 flex-1 rounded-xl border border-black/20 py-2.5 text-xs font-black transition-colors ${
                activeTab === "referrals"
                  ? "bg-[#F7D250] text-black shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]"
                  : "bg-[rgb(147_144_165/0.34)] text-black hover:bg-[rgb(147_144_165/0.44)]"
              }`}
            >
              {t("profilePageUi.tabs.referrals")}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("stats")}
              className={`min-w-0 flex-1 rounded-xl border border-black/20 py-2.5 text-xs font-black transition-colors ${
                activeTab === "stats"
                  ? "bg-[#F7D250] text-black shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]"
                  : "bg-[rgb(147_144_165/0.34)] text-black hover:bg-[rgb(147_144_165/0.44)]"
              }`}
            >
              {t("profilePageUi.tabs.activity")}
            </button>
          </div>

          <div className="mt-3 pt-3 border-t border-black/10">
            {activeTab === "referrals" && (
              <ReferralStatsGrid
                isLoading={referralStatsLoading}
                stats={referralStats}
                fetchError={referralStatsError}
              />
            )}
            {activeTab === "stats" && (
              <div className="space-y-3">
                <CompensationClaim />
                {activityLoading && !activityData ? (
                  <div className="flex justify-center py-10">
                    <Loader2 className="w-8 h-8 animate-spin text-black/45" />
                  </div>
                ) : activityError ? (
                  <p className="text-center text-sm text-red-600 font-semibold py-4">
                    {t("profilePageUi.activityLoadFailed")}
                  </p>
                ) : (
                  <PersonalStats stats={personalStatsData} embedded />
                )}
              </div>
            )}
          </div>
        </div>

        {activeTab === "referrals" && (
          <div className="relative z-40 space-y-4">
            <NamedReferralLinks />
            <ReferralHistorySection
              isLoading={referralStatsLoading}
              stats={referralStats}
              fetchError={referralStatsError}
            />
          </div>
        )}
      </div>

      <MarketDialog
        open={refRulesOpen}
        onClose={() => setRefRulesOpen(false)}
        title="Правила реферальной системы MergeVerse"
        maxWidthClass="max-w-lg"
        contentAlign="start"
        closeLabel="Понятно"
        children={
          <div className="text-sm text-black/90 leading-relaxed space-y-4">
            <section className="space-y-2">
              <h3 className="font-black text-black">1. Общие положения</h3>
              <ul className="list-disc pl-5 space-y-1">
                <li>
                  Реферальная система позволяет пользователям получать
                  дополнительные вознаграждения за приглашение новых участников
                  на платформу MergeVerse.
                </li>
                <li>
                  Каждому пользователю предоставляется уникальная реферальная
                  ссылка для приглашения других пользователей.
                </li>
              </ul>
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
        }
      />
    </div>
  );
}
