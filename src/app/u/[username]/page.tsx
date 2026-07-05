import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import LanguageBar from "@/components/LanguageBar";
import PortfolioInsights from "@/components/PortfolioInsights";
import ProjectsExplorer from "@/components/ProjectsExplorer";
import ReadmeActions from "@/components/ReadmeActions";
import {
  aggregateLanguages,
  buildActivityMap,
  compareWithTypicalDeveloper,
  getReadmeInsights,
  getRepos,
  getStackOptions,
  getUser,
} from "@/lib/github";

type Props = { params: Promise<{ username: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  return {
    title: `${username} - portfolio | One Click Portfolio`,
    description: `Automatically generated GitHub portfolio for ${username}`,
  };
}

export default async function PortfolioPage({ params }: Props) {
  const { username } = await params;
  const [user, repos] = await Promise.all([getUser(username), getRepos(username)]);
  if (!user) notFound();

  const langs = aggregateLanguages(repos);
  const insights = await getReadmeInsights(repos);
  const stackOptions = getStackOptions(repos);
  const activity = buildActivityMap(repos);
  const benchmark = compareWithTypicalDeveloper(langs);
  const totalStars = repos.reduce((sum, repo) => sum + repo.stargazers_count, 0);
  const blog =
    user.blog && (user.blog.startsWith("http") ? user.blog : `https://${user.blog}`);
  const since = new Date(user.created_at).getFullYear();

  return (
    <main className="glow flex-1 px-4 py-10 sm:py-14">
      <div className="mx-auto max-w-5xl">
        <Link href="/" className="text-sm text-muted transition-colors hover:text-accent">
          Back to One Click Portfolio
        </Link>

        <section className="mt-6 flex flex-col gap-6 rounded-3xl border border-card-border bg-card p-6 sm:flex-row sm:p-8">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={user.avatar_url}
            alt={user.login}
            className="h-28 w-28 shrink-0 rounded-2xl border border-card-border"
          />
          <div className="min-w-0 flex-1">
            <h1 className="text-3xl font-bold">{user.name ?? user.login}</h1>
            <a
              href={user.html_url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-accent hover:underline"
            >
              @{user.login}
            </a>
            {user.bio && <p className="mt-2 text-muted">{user.bio}</p>}
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-muted">
              {user.location && <span>{user.location}</span>}
              {user.company && <span>{user.company}</span>}
              <span>On GitHub since {since}</span>
              {blog && (
                <a
                  href={blog}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent-2 hover:underline"
                >
                  {blog.replace(/^https?:\/\//, "")}
                </a>
              )}
            </div>
          </div>
          <div className="grid shrink-0 grid-cols-3 gap-3 text-center sm:grid-cols-1 sm:text-right">
            <Stat value={repos.length} label="projects" />
            <Stat value={totalStars} label="stars" />
            <Stat value={user.followers} label="followers" />
          </div>
        </section>

        <section className="mt-8 flex flex-col justify-between gap-4 rounded-3xl border border-card-border bg-card p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <h2 className="text-xl font-bold">Profile README</h2>
            <p className="mt-1 text-sm text-muted">
              Generated from public repositories. Put it into{" "}
              <span className="font-mono text-accent">
                {user.login}/{user.login}
              </span>
            </p>
          </div>
          <ReadmeActions username={user.login} />
        </section>

        {langs.length > 0 && (
          <section className="mt-8 rounded-3xl border border-card-border bg-card p-6 sm:p-8">
            <h2 className="mb-4 text-xl font-bold">Technologies</h2>
            <LanguageBar stats={langs} />
          </section>
        )}

        <PortfolioInsights user={user} activity={activity} benchmark={benchmark} />

        {repos.length === 0 ? (
          <section className="mt-8">
            <h2 className="mb-4 text-xl font-bold">Projects</h2>
            <p className="text-muted">
              This profile has no public repositories after forks and archived repositories are hidden.
            </p>
          </section>
        ) : (
          <ProjectsExplorer
            repos={repos}
            owner={user.login}
            stackOptions={stackOptions}
            insights={insights}
          />
        )}

        <footer className="mt-14 text-center text-sm text-muted">
          Generated automatically by{" "}
          <Link href="/" className="text-accent hover:underline">
            One Click Portfolio
          </Link>
        </footer>
      </div>
    </main>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div>
      <div className="bg-gradient-to-r from-accent to-accent-2 bg-clip-text text-2xl font-bold text-transparent">
        {value.toLocaleString("ru-RU")}
      </div>
      <div className="text-xs text-muted">{label}</div>
    </div>
  );
}
