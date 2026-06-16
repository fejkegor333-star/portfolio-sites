export function GiveawayCardSkeleton() {
  return (
    <div
      className="flex h-[5.25rem] w-full animate-pulse flex-row overflow-hidden rounded-lg border border-black/10 sm:h-[5.5rem]"
      style={{ backgroundColor: "rgba(255,255,255,0.55)" }}
    >
      <div className="h-full min-h-0 min-w-[3.25rem] flex-1 bg-white sm:min-w-[3.5rem]" />
      <div className="flex h-full min-h-0 w-max shrink-0 flex-col self-stretch py-1 pl-1.5 pr-1 sm:py-1 sm:pl-2 sm:pr-1">
        <div className="grid h-full min-h-0 w-max max-w-full flex-1 grid-cols-1 grid-rows-[1fr_1fr_1fr] gap-0.5">
          <div
            className="min-h-0 h-full w-full rounded border"
            style={{
              backgroundColor: "rgba(212, 242, 220, 0.85)",
              borderColor: "rgba(15, 81, 50, 0.14)",
            }}
          />
          <div
            className="min-h-0 h-full w-full rounded border"
            style={{
              backgroundColor: "rgba(212, 242, 220, 0.85)",
              borderColor: "rgba(15, 81, 50, 0.14)",
            }}
          />
          <div
            className="min-h-0 h-full w-full rounded border border-black/10"
            style={{ backgroundColor: "rgba(247, 210, 80, 0.55)" }}
          />
        </div>
      </div>
    </div>
  );
}
