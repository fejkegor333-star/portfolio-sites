import { ListingCard, type MarketCardListing } from "./ListingCard";

interface ListingsGridProps {
  listings: MarketCardListing[];
  onAction: (listingId: string) => void;
  actionLabel?: "buy" | "sell";
}

export function ListingsGrid({
  listings,
  onAction,
  actionLabel = "buy",
}: ListingsGridProps) {
  return (
    <div
      className="flex gap-3 overflow-x-auto scrollbar-hide snap-x snap-mandatory"
      style={{ zIndex: 10 }}
    >
      {listings.map((listing) => (
        <div
          key={listing.id}
          className="shrink-0 w-[18vw] xs:w-[20vw] min-w-[100px] max-w-[120px] snap-center snap-always"
        >
          <ListingCard
            listing={listing}
            onAction={onAction}
            actionLabel={actionLabel}
          />
        </div>
      ))}
    </div>
  );
}
