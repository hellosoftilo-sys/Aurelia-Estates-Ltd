export default function PublicLoading() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
      <div className="h-8 w-64 animate-pulse rounded-sm bg-stone-border/60" />
      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((idx) => (
          <div
            key={idx}
            className="overflow-hidden rounded-sm border border-stone-border bg-white"
          >
            <div className="aspect-[16/10] w-full animate-pulse bg-ivory-muted" />
            <div className="space-y-3 p-6">
              <div className="h-3 w-24 animate-pulse rounded-sm bg-stone-border/60" />
              <div className="h-6 w-3/4 animate-pulse rounded-sm bg-stone-border/60" />
              <div className="h-4 w-full animate-pulse rounded-sm bg-stone-border/40" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
