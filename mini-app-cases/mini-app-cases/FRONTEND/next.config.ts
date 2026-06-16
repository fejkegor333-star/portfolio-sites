import type { NextConfig } from "next";

function apiOriginFromEnv(): string {
  const raw =
    process.env.NEXT_PUBLIC_API_URL || "https://testappdgsg.sbs/api";
  try {
    if (raw.startsWith("http://") || raw.startsWith("https://")) {
      return new URL(raw).origin;
    }
  } catch {
    /* относительный URL — connect-src 'self' */
  }
  return "";
}

/** CSP для Mini App: встраивание в Telegram + API + TON Connect + внешние CDN из кода. */
function contentSecurityPolicy(): string {
  const apiOrigin = apiOriginFromEnv();
  return [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval' blob: https://telegram.org https://*.telegram.org",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data: https:",
    "media-src 'self' blob: https:",
    "worker-src 'self' blob:",
    "manifest-src 'self'",
    [
      "connect-src 'self'",
      apiOrigin,
      "https://web.telegram.org",
      "https://telegram.org",
      "https://*.telegram.org",
      "wss://web.telegram.org",
      "wss://*.web.telegram.org",
      "https://*.ton.org",
      "https://ton.org",
      "wss://*.ton.org",
      "https://bridge.tonapi.io",
      "wss://bridge.tonapi.io",
      "https://connect.tonhubapi.com",
      "https://ton.access.orbs.network",
      "https://api.coingecko.com",
      "https://cdn.changes.tg",
      "https://nft.fragment.com",
      "https://fragment.com",
      "https://files.svgcdn.io",
      "https://cdn.jsdelivr.net",
      "https://unpkg.com",
      "https://*.lottiefiles.com",
      "https://lottie.host",
      "https://api.dicebear.com",
      "https://images.unsplash.com",
    ]
      .filter(Boolean)
      .join(" "),
    "frame-src 'self' https://web.telegram.org https://telegram.org https://wallet.tg https://*.wallet.tg",
    "frame-ancestors https://web.telegram.org https://telegram.org 'self'",
    "form-action 'self' https://telegram.org https://web.telegram.org",
    "upgrade-insecure-requests",
  ].join("; ");
}

const securityHeaders = [
  { key: "X-DNS-Prefetch-Control", value: "on" },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=()",
  },
  {
    key: "Content-Security-Policy",
    value: contentSecurityPolicy(),
  },
];

const nextConfig: NextConfig = {
  reactCompiler: true,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
