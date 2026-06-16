"use client";

import type { ReactNode } from "react";
import { Providers } from "./providers";
import { TelegramInit } from "../components/TelegramInit";
import { BackgroundPattern } from "../components/BackgroundPattern";
import { GlobalModals } from "../components/GlobalModals";
import { MonthlyResetChecker } from "../components/collection/MonthlyResetChecker";
import { AuthProvider } from "../components/AuthProvider";
import { useLottiePrefetch } from "../hooks/useLottiePrefetch";

export function ClientAppShell({ children }: { children: ReactNode }) {
  useLottiePrefetch();

  return (
    <>
      <TelegramInit />
      <Providers>
        <AuthProvider>
          <BackgroundPattern />
          <MonthlyResetChecker />
          <div className="tg-app-scroll pt-24">{children}</div>
          <GlobalModals />
        </AuthProvider>
      </Providers>
    </>
  );
}
