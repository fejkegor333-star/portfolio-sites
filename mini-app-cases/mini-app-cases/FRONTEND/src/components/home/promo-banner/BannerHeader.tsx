interface BannerHeaderProps {
  title: string;
  subtitle: string;
}

export function BannerHeader({ title, subtitle }: BannerHeaderProps) {
  return (
    <div className="flex-1">
      <div
        className="font-black text-2xl leading-tight mb-1"
        style={{
          background: "linear-gradient(135deg, #ffffff 0%, #f7d250 100%)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
          textShadow: "0 2px 10px rgba(247, 210, 80, 0.3)",
        }}
      >
        {title}
      </div>
      <div
        className="font-black text-xl leading-tight"
        style={{
          background: "linear-gradient(135deg, #f7d250 0%, #fbbf24 100%)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
          textShadow: "0 2px 8px rgba(247, 210, 80, 0.2)",
        }}
      >
        {subtitle}
      </div>
    </div>
  );
}
