"use client";

import { type PropsWithChildren, useEffect, useState } from "react";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { I18nProvider } from "@/i18n/I18nContext";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TonConnectUIProvider } from "@tonconnect/ui-react";
import { ToastProvider } from "@/contexts/ToastContext";

export function Providers({ children }: PropsWithChildren) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000, // 1 minute
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  useEffect(() => {
    // Initialize Telegram WebApp
    if (typeof window !== "undefined" && window.Telegram?.WebApp) {
      const tg = window.Telegram.WebApp;
      tg.ready();
      tg.expand();
      tg.enableClosingConfirmation();
      /* Только на тач: на ПК этот вызов в некоторых версиях WebView мешает скроллу колесом/трекпадом. */
      if (window.matchMedia("(pointer: coarse)").matches) {
        try {
          tg.disableVerticalSwipes?.();
        } catch {
          /* старые клиенты Telegram без метода */
        }
      }
    }
  }, []);

  return (
    <TonConnectUIProvider
      manifestUrl="https://testappdgsg.sbs/tonconnect-manifest.json"
      restoreConnection={false}
      language="ru"
    >
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <I18nProvider>
            <ToastProvider>{children}</ToastProvider>
          </I18nProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </TonConnectUIProvider>
  );
}
