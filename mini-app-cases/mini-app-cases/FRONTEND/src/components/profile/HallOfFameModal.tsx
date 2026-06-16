import { X, Trophy, Crown, Medal } from "lucide-react";
import { useI18n } from "@/i18n/I18nContext";

interface HallOfFameModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface LeaderboardEntry {
  rank: number;
  username: string;
  level: number;
  earnings: number;
  cards: number;
}

const MOCK_LEADERBOARD: LeaderboardEntry[] = [
  { rank: 1, username: "CryptoKing", level: 25, earnings: 50000, cards: 1200 },
  { rank: 2, username: "MergeQueen", level: 23, earnings: 42000, cards: 980 },
  { rank: 3, username: "CardMaster", level: 22, earnings: 38000, cards: 850 },
  { rank: 4, username: "ProPlayer", level: 20, earnings: 32000, cards: 720 },
  { rank: 5, username: "GameChamp", level: 19, earnings: 28000, cards: 650 },
];

export function HallOfFameModal({ isOpen, onClose }: HallOfFameModalProps) {
  const { t, language } = useI18n();
  if (!isOpen) return null;

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="w-6 h-6 text-yellow-500" />;
      case 2:
        return <Medal className="w-6 h-6 text-gray-400" />;
      case 3:
        return <Medal className="w-6 h-6 text-amber-700" />;
      default:
        return <Trophy className="w-5 h-5" style={{ color: "var(--text)" }} />;
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-60 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl p-6 relative max-h-[80vh] overflow-y-auto"
        style={{ backgroundColor: "var(--surface)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-white/10 transition-all"
          aria-label={t("common.close")}
        >
          <X className="w-5 h-5" style={{ color: "var(--text)" }} />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <Trophy className="w-8 h-8" style={{ color: "#667eea" }} />
          <h2 className="text-2xl font-bold" style={{ color: "var(--text)" }}>
            {t("hallOfFameModalUi.title")}
          </h2>
        </div>

        <div className="space-y-3">
          {MOCK_LEADERBOARD.map((entry) => (
            <div
              key={entry.rank}
              className={`p-4 rounded-xl transition-all duration-300 hover:scale-[1.02] ${
                entry.rank <= 3 ? "border-2" : ""
              }`}
              style={{
                backgroundColor: "var(--bg)",
                borderColor:
                  entry.rank === 1
                    ? "#fbbf24"
                    : entry.rank === 2
                    ? "#9ca3af"
                    : entry.rank === 3
                    ? "#92400e"
                    : "transparent",
              }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex items-center justify-center w-10">
                    {getRankIcon(entry.rank)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className="font-bold text-lg"
                        style={{ color: "var(--text)" }}
                      >
                        {entry.username}
                      </span>
                      <span
                        className="text-xs px-2 py-1 rounded-full"
                        style={{
                          backgroundColor: "#667eea20",
                          color: "#667eea",
                        }}
                      >
                        L{entry.level}
                      </span>
                    </div>
                    <div className="flex gap-4 text-sm">
                      <span style={{ color: "var(--text-secondary)" }}>
                        {t("hallOfFameModalUi.cards").replace(
                          "{count}",
                          String(entry.cards)
                        )}
                      </span>
                      <span
                        className="font-semibold"
                        style={{ color: "#10b981" }}
                      >
                        ${entry.earnings.toLocaleString(language)}
                      </span>
                    </div>
                  </div>
                </div>
                <div
                  className="text-2xl font-bold"
                  style={{ color: "var(--text-secondary)" }}
                >
                  #{entry.rank}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div
          className="mt-6 p-4 rounded-xl text-center"
          style={{ backgroundColor: "#667eea20" }}
        >
          <p className="text-sm font-semibold" style={{ color: "#667eea" }}>
            {t("hallOfFameModalUi.footer")}
          </p>
        </div>
      </div>
    </div>
  );
}
