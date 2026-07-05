import { LangStat, LANG_COLORS } from "@/lib/github";

export default function LanguageBar({ stats }: { stats: LangStat[] }) {
  if (!stats.length) return null;
  const top = stats.slice(0, 8);
  return (
    <div>
      <div className="flex h-2.5 rounded-full overflow-hidden border border-card-border">
        {top.map((l) => (
          <div
            key={l.name}
            style={{
              width: `${l.percent}%`,
              background: LANG_COLORS[l.name] ?? "#8b96ad",
            }}
            title={`${l.name}: ${l.percent.toFixed(1)}%`}
          />
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-muted">
        {top.map((l) => (
          <span key={l.name} className="flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ background: LANG_COLORS[l.name] ?? "#8b96ad" }}
            />
            {l.name}
            <span className="text-muted/60">{l.percent.toFixed(0)}%</span>
          </span>
        ))}
      </div>
    </div>
  );
}
