import { Sparkles } from "lucide-react";

export function BannerBackground() {
  return (
    <>
      {/* Background Gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(135deg, #2d3436 0%, #636e72 40%, #f7d250 100%)",
        }}
      />

      {/* Grid Pattern Overlay */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
          `,
          backgroundSize: "20px 20px",
        }}
      />

      {/* Decorative Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-2 left-4">
          <Sparkles className="w-4 h-4 text-white animate-pulse" />
        </div>
        <div className="absolute top-8 right-8">
          <Sparkles className="w-3 h-3 text-white animate-pulse delay-300" />
        </div>
        <div className="absolute bottom-4 left-8">
          <Sparkles className="w-2 h-2 text-white animate-pulse delay-700" />
        </div>
        <div className="absolute bottom-8 right-4">
          <Sparkles className="w-3 h-3 text-white animate-pulse delay-500" />
        </div>
      </div>

      {/* Floating Sparkles Animation */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-4 left-1/4 w-1 h-1 bg-white/60 rounded-full animate-ping" />
        <div className="absolute top-1/2 right-1/4 w-1 h-1 bg-white/60 rounded-full animate-ping delay-1000" />
        <div className="absolute bottom-6 left-1/3 w-1 h-1 bg-white/60 rounded-full animate-ping delay-500" />
      </div>
    </>
  );
}
