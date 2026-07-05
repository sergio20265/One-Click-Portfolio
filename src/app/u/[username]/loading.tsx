export default function Loading() {
  return (
    <main className="glow flex-1 px-4 py-10 sm:py-14">
      <div className="max-w-5xl mx-auto animate-pulse">
        <div className="h-4 w-40 bg-card rounded" />
        <div className="mt-6 h-44 bg-card border border-card-border rounded-3xl" />
        <div className="mt-8 h-24 bg-card border border-card-border rounded-3xl" />
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-48 bg-card border border-card-border rounded-2xl"
            />
          ))}
        </div>
      </div>
    </main>
  );
}
