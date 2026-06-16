"use client";

interface WelcomeBannerProps {
  title: string;
  subtitle: string;
}

export function WelcomeBanner({ title, subtitle }: WelcomeBannerProps) {
  return (
    <div className="relative z-30 text-center mb-8 pt-4">
      <h1 className="text-3xl font-black text-gray-800 mb-3">{title}</h1>
      <p className="text-base text-gray-600 max-w-md mx-auto leading-relaxed">
        {subtitle}
      </p>
    </div>
  );
}
