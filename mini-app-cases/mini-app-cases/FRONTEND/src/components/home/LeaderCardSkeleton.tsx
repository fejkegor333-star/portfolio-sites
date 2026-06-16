export function LeaderCardSkeleton() {
  return (
    <div className="shrink-0 w-48 snap-start">
      <div className="bg-white/20 rounded-xl p-3 animate-pulse">
        {/* Rank Badge Skeleton */}
        <div className="flex items-center justify-between mb-3">
          <div className="w-8 h-8 bg-white/30 rounded-full"></div>
          <div className="w-16 h-6 bg-white/30 rounded-lg"></div>
        </div>

        {/* Main Gift Skeleton */}
        <div className="flex flex-col items-center mb-3">
          <div className="w-20 h-20 bg-white/30 rounded-xl mb-2"></div>
          <div className="w-24 h-4 bg-white/30 rounded mb-1"></div>
          <div className="w-16 h-3 bg-white/30 rounded"></div>
        </div>

        {/* Other Gifts Skeleton */}
        <div className="flex gap-2 justify-center mb-3">
          <div className="w-12 h-12 bg-white/30 rounded-lg"></div>
          <div className="w-12 h-12 bg-white/30 rounded-lg"></div>
          <div className="w-12 h-12 bg-white/30 rounded-lg"></div>
        </div>

        {/* Username Skeleton */}
        <div className="w-full h-4 bg-white/30 rounded mb-2"></div>
        <div className="w-3/4 h-3 bg-white/30 rounded mx-auto"></div>
      </div>
    </div>
  );
}
