export default function AdminLoading() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="h-8 w-56 animate-pulse rounded-sm bg-stone-border/60" />
        <div className="h-4 w-80 animate-pulse rounded-sm bg-stone-border/40" />
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="h-32 animate-pulse rounded-sm border border-stone-border bg-white p-6"
          />
        ))}
      </div>
      <div className="h-64 animate-pulse rounded-sm border border-stone-border bg-white" />
    </div>
  );
}
