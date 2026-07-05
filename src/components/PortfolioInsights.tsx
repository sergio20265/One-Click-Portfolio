import type { ActivityBucket, GhUser, StackBenchmark } from "@/lib/github";

export default function PortfolioInsights({
  user,
  activity,
  benchmark,
}: {
  user: GhUser;
  activity: ActivityBucket[];
  benchmark: StackBenchmark[];
}) {
  const privateRepos =
    typeof user.total_private_repos === "number" ? user.total_private_repos : null;

  return (
    <section className="mt-8 grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
      <div className="bg-card border border-card-border rounded-3xl p-6">
        <h2 className="text-xl font-bold">Repository visibility</h2>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <Metric label="Public" value={user.public_repos} />
          <Metric label="Private" value={privateRepos ?? "hidden"} />
        </div>
        <p className="mt-3 text-sm text-muted">
          GitHub returns private repository counts only for authenticated profiles with access.
        </p>
      </div>

      <div className="bg-card border border-card-border rounded-3xl p-6">
        <h2 className="text-xl font-bold">Activity heatmap</h2>
        <div className="mt-4 grid grid-cols-12 gap-1.5">
          {activity.map((bucket, index) => (
            <div key={`${bucket.label}-${index}`} className="min-w-0">
              <div
                title={`${bucket.label}: ${bucket.count} updated repos`}
                className="aspect-square rounded-md border border-card-border"
                style={{
                  background:
                    bucket.count === 0
                      ? "rgba(139, 150, 173, 0.1)"
                      : `rgba(34, 211, 238, ${0.2 + bucket.level * 0.18})`,
                }}
              />
              <div className="mt-1 truncate text-center text-[10px] text-muted">
                {bucket.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-card border border-card-border rounded-3xl p-6 lg:col-span-2">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="text-xl font-bold">Stack vs typical developer</h2>
          <p className="text-sm text-muted">Benchmark is an internal public-repo baseline.</p>
        </div>
        <div className="mt-5 grid gap-3">
          {benchmark.map((item) => (
            <div key={item.name} className="grid gap-2 sm:grid-cols-[120px_1fr_68px_1fr_68px] sm:items-center">
              <div className="font-mono text-sm">{item.name}</div>
              <Bar value={item.userPercent} tone="user" />
              <div className="text-right text-sm text-muted">{item.userPercent.toFixed(0)}%</div>
              <Bar value={item.benchmarkPercent} tone="benchmark" />
              <div className="text-right text-sm text-muted">{item.benchmarkPercent.toFixed(0)}%</div>
            </div>
          ))}
        </div>
        <div className="mt-3 flex gap-4 text-xs text-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-accent-2" />
            This profile
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-muted" />
            Typical developer
          </span>
        </div>
      </div>
    </section>
  );
}

function Metric({ value, label }: { value: number | string; label: string }) {
  return (
    <div className="rounded-2xl border border-card-border bg-background p-4">
      <div className="text-2xl font-bold text-accent-2">
        {typeof value === "number" ? value.toLocaleString("ru-RU") : value}
      </div>
      <div className="text-xs text-muted">{label}</div>
    </div>
  );
}

function Bar({ value, tone }: { value: number; tone: "user" | "benchmark" }) {
  return (
    <div className="h-2.5 overflow-hidden rounded-full bg-background">
      <div
        className={tone === "user" ? "h-full bg-accent-2" : "h-full bg-muted"}
        style={{ width: `${Math.min(100, value)}%` }}
      />
    </div>
  );
}
