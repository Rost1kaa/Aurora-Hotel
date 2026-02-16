import { Container } from "@/components/ui/container";

function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-2xl border border-border-gray bg-white">
      <div className="h-60 animate-pulse bg-neutral-bg" />
      <div className="space-y-3 p-6">
        <div className="h-4 w-24 animate-pulse rounded bg-neutral-bg" />
        <div className="h-6 w-2/3 animate-pulse rounded bg-neutral-bg" />
        <div className="h-4 w-full animate-pulse rounded bg-neutral-bg" />
      </div>
    </div>
  );
}

export default function RoomsLoading() {
  return (
    <div className="pb-20 pt-10 md:pt-14">
      <Container>
        <div className="mb-8 h-28 animate-pulse rounded-2xl border border-border-gray bg-white" />
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <SkeletonCard key={index} />
          ))}
        </div>
      </Container>
    </div>
  );
}

