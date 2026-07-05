"use client";

import { useMemo, useState } from "react";
import type { GhRepo, RepoInsightMap } from "@/lib/github";

function getDemoUrl(repo: GhRepo, owner: string): string | null {
  if (repo.homepage) return repo.homepage.startsWith("http") ? repo.homepage : `https://${repo.homepage}`;
  if (repo.name.toLowerCase() === `${owner.toLowerCase()}.github.io`) return `https://${repo.name}`;
  if (repo.topics.includes("github-pages")) return `https://${owner}.github.io/${repo.name}/`;
  return null;
}

function fallbackDescription(repo: GhRepo): string {
  if (repo.description) return repo.description;
  const parts = ["Project"];
  if (repo.language) parts.push(`built with ${repo.language}`);
  if (repo.topics.length) parts.push(`around ${repo.topics.slice(0, 3).join(", ")}`);
  return parts.join(" ");
}

function getStackTags(repo: GhRepo, insight: RepoInsightMap[string] | undefined): string[] {
  return [
    ...new Set([
      ...(insight?.technologies ?? []),
      ...(repo.language ? [repo.language] : []),
      ...repo.topics.slice(0, 5),
    ]),
  ].slice(0, 8);
}

export default function ProjectsExplorer({
  repos,
  owner,
  stackOptions,
  insights,
}: {
  repos: GhRepo[];
  owner: string;
  stackOptions: string[];
  insights: RepoInsightMap;
}) {
  const [query, setQuery] = useState("");
  const [stack, setStack] = useState("all");

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return repos.filter((repo) => {
      const insight = insights[repo.full_name];
      const haystack = [
        repo.name,
        repo.description,
        repo.language,
        repo.topics.join(" "),
        insight?.summary,
        insight?.technologies.join(" "),
        insight?.architecture.join(" "),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      const matchesQuery = !normalizedQuery || haystack.includes(normalizedQuery);
      const matchesStack =
        stack === "all" || repo.language === stack || repo.topics.includes(stack);
      return matchesQuery && matchesStack;
    });
  }, [insights, query, repos, stack]);

  return (
    <section className="mt-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-bold">
            Projects <span className="text-muted font-normal text-base">· {filtered.length}/{repos.length}</span>
          </h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-[minmax(220px,1fr)_180px] sm:min-w-[460px]">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search projects"
            className="h-11 rounded-xl border border-card-border bg-card px-3 text-sm outline-none transition-colors placeholder:text-muted/60 focus:border-accent"
          />
          <select
            value={stack}
            onChange={(event) => setStack(event.target.value)}
            className="h-11 rounded-xl border border-card-border bg-card px-3 text-sm outline-none transition-colors focus:border-accent"
          >
            <option value="all">All stack</option>
            {stackOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="mt-5 text-muted">No projects match this stack or search query.</p>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {filtered.slice(0, 30).map((repo) => {
            const insight = insights[repo.full_name];
            const stackTags = getStackTags(repo, insight);
            const demo = getDemoUrl(repo, owner);
            return (
              <article key={repo.id} className="card-hover flex flex-col bg-card border border-card-border rounded-2xl p-5">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="min-w-0 break-all text-lg font-semibold">
                    <a href={repo.html_url} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-accent">
                      {repo.name}
                    </a>
                  </h3>
                  <span className="shrink-0 rounded-full border border-card-border px-2.5 py-1 font-mono text-[11px] uppercase tracking-wide text-accent-2">
                    {insight?.role ?? "Project"}
                  </span>
                </div>

                <p className="mt-2 flex-1 text-sm text-muted">
                  {insight?.summary ?? fallbackDescription(repo)}
                </p>

                {(stackTags.length > 0 || (insight?.architecture.length ?? 0) > 0) && (
                  <div className="mt-4 grid gap-3 text-xs text-muted">
                    {stackTags.length > 0 && (
                      <div>
                        <div className="mb-1 font-semibold text-foreground">Stack</div>
                        <div className="flex flex-wrap gap-1.5">
                          {stackTags.map((tech) => (
                            <span key={tech} className="rounded-md border border-card-border bg-background px-2 py-0.5 font-mono">
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {(insight?.architecture.length ?? 0) > 0 && (
                      <div>
                        <div className="mb-1 font-semibold text-foreground">Architecture</div>
                        <div className="flex flex-wrap gap-1.5">
                          {insight?.architecture.map((item) => (
                            <span key={item} className="rounded-md border border-card-border bg-background px-2 py-0.5">
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-card-border pt-4 text-sm text-muted">
                  {repo.language && <span>{repo.language}</span>}
                  <span title="Stars">Stars {repo.stargazers_count}</span>
                  <span title="Forks">Forks {repo.forks_count}</span>
                  {insight?.sourceUrl && (
                    <a href={insight.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
                      README
                    </a>
                  )}
                  {demo && (
                    <a href={demo} target="_blank" rel="noopener noreferrer" className="ml-auto font-semibold text-accent-2 hover:underline">
                      Demo
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
