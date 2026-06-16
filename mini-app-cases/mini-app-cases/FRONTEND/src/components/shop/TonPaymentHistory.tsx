"use client";

import { useEffect, useState } from "react";
import { useTheme } from "@/contexts/ThemeContext";
import { CheckCircle, Clock, XCircle, ExternalLink } from "lucide-react";
import { api } from "@/lib/api";
import { useI18n } from "@/i18n/I18nContext";

interface Payment {
  id: string;
  amount: number;
  status: string;
  txHash: string | null;
  createdAt: string;
}

export function TonPaymentHistory() {
  const { theme } = useTheme();
  const { t, language } = useI18n();
  const isDark = theme === "dark";
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      const data = await api.getTonPaymentHistory();
      setPayments(data);
    } catch (error) {
      console.error("Failed to fetch payment history:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return <CheckCircle className="w-5 h-5" style={{ color: "#10b981" }} />;
      case "PENDING":
        return <Clock className="w-5 h-5" style={{ color: "#f59e0b" }} />;
      case "FAILED":
        return <XCircle className="w-5 h-5" style={{ color: "#ef4444" }} />;
      default:
        return null;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return t("tonHistoryUi.status.completed");
      case "PENDING":
        return t("tonHistoryUi.status.pending");
      case "FAILED":
        return t("tonHistoryUi.status.failed");
      default:
        return status;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(language, {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="p-6 text-center">
        <p style={{ color: isDark ? "#999" : "#666" }}>{t("common.loading")}</p>
      </div>
    );
  }

  if (payments.length === 0) {
    return (
      <div className="p-6 text-center">
        <p style={{ color: isDark ? "#999" : "#666" }}>
          {t("tonHistoryUi.empty")}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3 font-['Montserrat']">
      <h3
        className="text-lg font-black mb-4"
        style={{ color: isDark ? "#FFD700" : "#1a1a1a" }}
      >
        💎 {t("tonHistoryUi.title")}
      </h3>

      {payments.map((payment) => (
        <div
          key={payment.id}
          className="p-4 rounded-xl border-2"
          style={{
            backgroundColor: isDark
              ? "rgba(255, 215, 0, 0.05)"
              : "rgba(0, 0, 0, 0.03)",
            borderColor: isDark
              ? "rgba(255, 215, 0, 0.2)"
              : "rgba(0, 0, 0, 0.1)",
          }}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              {getStatusIcon(payment.status)}
              <span
                className="text-sm font-bold"
                style={{ color: isDark ? "#fff" : "#000" }}
              >
                ${payment.amount}
              </span>
            </div>
            <span
              className="text-xs font-bold"
              style={{
                color:
                  payment.status === "COMPLETED"
                    ? "#10b981"
                    : payment.status === "PENDING"
                    ? "#f59e0b"
                    : "#ef4444",
              }}
            >
              {getStatusText(payment.status)}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span
              className="text-xs"
              style={{ color: isDark ? "#999" : "#666" }}
            >
              {formatDate(payment.createdAt)}
            </span>

            {payment.txHash && (
              <a
                href={`https://tonscan.org/tx/${payment.txHash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-xs font-bold transition-opacity hover:opacity-70"
                style={{ color: "#0088cc" }}
              >
                TX
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
