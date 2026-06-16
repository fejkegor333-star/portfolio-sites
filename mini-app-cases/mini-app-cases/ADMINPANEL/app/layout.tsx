"use client";

import { Montserrat } from "next/font/google";
import "./globals.css";
import { ReactQueryProvider } from "../providers/ReactQueryProvider";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-montserrat",
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        {/* Без async: к моменту гидрации window.Telegram уже есть (иначе initData не читается). */}
        <script src="https://telegram.org/js/telegram-web-app.js" />
        <title>MergeVerse Admin Panel</title>
        <meta
          name="description"
          content="Administrative dashboard for MergeVerse game"
        />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover"
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
      </head>
      <body className={`${montserrat.variable} antialiased`}>
        <ReactQueryProvider>{children}</ReactQueryProvider>
      </body>
    </html>
  );
}
