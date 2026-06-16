"use client";

import { X, Share2, Copy, Check } from "lucide-react";
import { useState } from "react";
import { useI18n } from "@/i18n/I18nContext";

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  username: string;
}

export function ShareModal({ isOpen, onClose, username }: ShareModalProps) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);

  const referralLink = `https://t.me/lolzdima_bot?start=${username}`;

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator
        .share({
          title: t("shareModalUi.nativeShare.title"),
          text: t("shareModalUi.nativeShare.text"),
          url: referralLink,
        })
        .catch((err) => console.log(t("shareModalUi.nativeShare.errorLog"), err));
    } else {
      handleCopy();
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-60 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl p-6 relative"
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

        <h2
          className="text-2xl font-bold mb-6"
          style={{ color: "var(--text)" }}
        >
          {t("shareModalUi.title")}
        </h2>

        <div className="space-y-4">
          <div>
            <label
              className="block text-sm mb-2"
              style={{ color: "var(--text-secondary)" }}
            >
              {t("shareModalUi.yourLink")}
            </label>
            <div
              className="flex items-center gap-2 p-3 rounded-xl"
              style={{
                backgroundColor: "var(--bg)",
                border: "2px solid var(--border)",
              }}
            >
              <span
                className="flex-1 text-sm truncate"
                style={{ color: "var(--text)" }}
              >
                {referralLink}
              </span>
              <button
                onClick={handleCopy}
                className="p-2 rounded-lg hover:bg-white/10 transition-all"
              >
                {copied ? (
                  <Check className="w-5 h-5 text-green-500" />
                ) : (
                  <Copy className="w-5 h-5" style={{ color: "var(--text)" }} />
                )}
              </button>
            </div>
          </div>

          <div
            className="p-4 rounded-xl"
            style={{ backgroundColor: "#10b98120" }}
          >
            <p
              className="text-sm font-semibold mb-2"
              style={{ color: "#10b981" }}
            >
              {t("shareModalUi.earnTitle")}
            </p>
            <ul
              className="text-xs space-y-1"
              style={{ color: "var(--text-secondary)" }}
            >
              <li>{t("shareModalUi.earnLi1")}</li>
              <li>{t("shareModalUi.earnLi2")}</li>
              <li>{t("shareModalUi.earnLi3")}</li>
            </ul>
          </div>

          <button
            onClick={handleShare}
            className="w-full py-3 rounded-xl font-bold text-white transition-all duration-300 hover:scale-[1.02] flex items-center justify-center gap-2"
            style={{
              background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
            }}
          >
            <Share2 className="w-5 h-5" />
            {t("shareModalUi.share")}
          </button>
        </div>
      </div>
    </div>
  );
}
