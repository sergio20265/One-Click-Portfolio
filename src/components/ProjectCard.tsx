import { describeRepo, demoUrl, detectType, GhRepo, LANG_COLORS } from "@/lib/github";

export default function ProjectCard({
  repo,
  owner,
}: {
  repo: GhRepo;
  owner: string;
}) {
  const demo = demoUrl(repo, owner);
  const langColor = repo.language ? LANG_COLORS[repo.language] ?? "#8b96ad" : null;

  return (
    <article className="card-hover flex flex-col bg-card border border-card-border rounded-2xl p-5">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold text-lg break-all">
          <a
            href={repo.html_url}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-accent transition-colors"
          >
            {repo.name}
          </a>
        </h3>
        <span className="shrink-0 text-[11px] uppercase tracking-wide font-mono text-accent-2 border border-card-border rounded-full px-2.5 py-1">
          {detectType(repo)}
        </span>
      </div>

      <p className="mt-2 text-sm text-muted flex-1">{describeRepo(repo)}</p>

      {repo.topics.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {repo.topics.slice(0, 5).map((t) => (
            <span
              key={t}
              className="text-xs font-mono bg-background border border-card-border rounded-md px-2 py-0.5 text-muted"
            >
              #{t}
            </span>
          ))}
        </div>
      )}

      <div className="mt-4 pt-4 border-t border-card-border flex items-center gap-4 text-sm text-muted">
        {repo.language && (
          <span className="flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ background: langColor ?? undefined }}
            />
            {repo.language}
          </span>
        )}
        <span title="Звёзды">⭐ {repo.stargazers_count}</span>
        <span title="Форки">🍴 {repo.forks_count}</span>
        {demo && (
          <a
            href={demo}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-auto text-accent-2 font-semibold hover:underline"
          >
            Демо ↗
          </a>
        )}
      </div>
    </article>
  );
}
