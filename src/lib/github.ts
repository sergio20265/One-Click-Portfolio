const GH_API = "https://api.github.com";

export interface GhUser {
  login: string;
  name: string | null;
  avatar_url: string;
  bio: string | null;
  blog: string | null;
  location: string | null;
  company: string | null;
  twitter_username: string | null;
  followers: number;
  following: number;
  public_repos: number;
  total_private_repos?: number;
  html_url: string;
  created_at: string;
}

export interface GhRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  topics: string[];
  fork: boolean;
  archived: boolean;
  size: number;
  pushed_at: string;
  created_at: string;
  license: { spdx_id: string | null; name: string } | null;
}

interface GhReadme {
  content: string;
  encoding: string;
  html_url: string;
}

export interface RepoInsight {
  summary: string;
  technologies: string[];
  architecture: string[];
  role: string;
  sourceUrl?: string;
}

export type RepoInsightMap = Record<string, RepoInsight>;

async function ghFetch<T>(path: string): Promise<T | null> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  const res = await fetch(`${GH_API}${path}`, {
    headers,
    next: { revalidate: 1800 },
  });
  if (!res.ok) return null;
  return res.json() as Promise<T>;
}

export function getUser(username: string) {
  return ghFetch<GhUser>(`/users/${encodeURIComponent(username)}`);
}

export async function getRepos(username: string): Promise<GhRepo[]> {
  const repos = await ghFetch<GhRepo[]>(
    `/users/${encodeURIComponent(username)}/repos?per_page=100&sort=pushed`
  );
  if (!repos) return [];
  const now = Date.now();
  return repos
    .filter((r) => !r.fork && !r.archived)
    .map((r) => {
      const ageDays = (now - new Date(r.pushed_at).getTime()) / 86_400_000;
      const recency = Math.max(0, 365 - ageDays) / 365;
      const score =
        r.stargazers_count * 3 +
        r.forks_count * 2 +
        recency * 10 +
        (r.description ? 2 : 0) +
        (r.homepage ? 3 : 0);
      return { repo: r, score };
    })
    .sort((a, b) => b.score - a.score)
    .map((x) => x.repo);
}

/* ---------- Aggregated language stats ---------- */

export interface LangStat {
  name: string;
  count: number;
  percent: number;
}

export function aggregateLanguages(repos: GhRepo[]): LangStat[] {
  const map = new Map<string, number>();
  for (const r of repos) {
    if (r.language) map.set(r.language, (map.get(r.language) ?? 0) + 1);
  }
  const total = [...map.values()].reduce((a, b) => a + b, 0) || 1;
  return [...map.entries()]
    .map(([name, count]) => ({ name, count, percent: (count / total) * 100 }))
    .sort((a, b) => b.count - a.count);
}

export function getStackOptions(repos: GhRepo[]): string[] {
  const values = new Set<string>();
  for (const repo of repos) {
    if (repo.language) values.add(repo.language);
    for (const topic of repo.topics) values.add(topic);
  }
  return [...values].sort((a, b) => a.localeCompare(b));
}

export const LANG_COLORS: Record<string, string> = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Python: "#3572a5",
  Java: "#b07219",
  Kotlin: "#a97bff",
  Swift: "#f05138",
  Go: "#00add8",
  Rust: "#dea584",
  "C++": "#f34b7d",
  C: "#555555",
  "C#": "#178600",
  PHP: "#4f5d95",
  Ruby: "#701516",
  Dart: "#00b4ab",
  HTML: "#e34c26",
  CSS: "#563d7c",
  SCSS: "#c6538c",
  Vue: "#41b883",
  Svelte: "#ff3e00",
  Shell: "#89e051",
  Lua: "#000080",
  Astro: "#ff5a03",
};

/* ---------- Auto description ---------- */

interface TypeRule {
  test: RegExp;
  label: string;
}

const TYPE_RULES: TypeRule[] = [
  { test: /bot|telegram|discord/i, label: "бот" },
  { test: /api|backend|server|service/i, label: "серверное API" },
  { test: /cli|tool|util/i, label: "CLI-инструмент" },
  { test: /lib|sdk|package|plugin|framework/i, label: "библиотека" },
  { test: /android|ios|mobile|flutter|react-native/i, label: "мобильное приложение" },
  { test: /game/i, label: "игра" },
  { test: /site|landing|portfolio|blog|www/i, label: "веб-сайт" },
  { test: /app|dashboard|admin|panel/i, label: "веб-приложение" },
  { test: /docs|wiki|notes|awesome/i, label: "документация и заметки" },
  { test: /config|dotfiles/i, label: "конфигурация" },
  { test: /template|starter|boilerplate/i, label: "шаблон для старта" },
];

export function detectType(repo: GhRepo): string {
  const haystack = `${repo.name} ${repo.topics.join(" ")} ${repo.description ?? ""}`;
  for (const rule of TYPE_RULES) {
    if (rule.test.test(haystack)) return rule.label;
  }
  return "проект";
}

export function describeRepo(repo: GhRepo): string {
  if (repo.description) return repo.description;
  const type = detectType(repo);
  const parts = [`Автоописание: ${type}`];
  if (repo.language) parts.push(`на ${repo.language}`);
  if (repo.topics.length) {
    parts.push(`· темы: ${repo.topics.slice(0, 4).join(", ")}`);
  }
  const year = new Date(repo.created_at).getFullYear();
  parts.push(`· создан в ${year} г.`);
  return parts.join(" ");
}

function cleanReadmeText(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*]\([^)]*\)/g, " ")
    .replace(/\[[^\]]+]\([^)]*\)/g, (match) => match.replace(/^\[|\]\([^)]*\)$/g, ""))
    .replace(/[#>*_`~|-]/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function decodeReadme(readme: GhReadme): string {
  if (readme.encoding !== "base64") return readme.content;
  return Buffer.from(readme.content, "base64").toString("utf8");
}

function pickMatches(text: string, patterns: Record<string, RegExp>): string[] {
  return Object.entries(patterns)
    .filter(([, pattern]) => pattern.test(text))
    .map(([label]) => label);
}

const TECH_PATTERNS: Record<string, RegExp> = {
  React: /\breact\b/i,
  "Next.js": /\bnext(?:\.js)?\b/i,
  TypeScript: /\btypescript\b|\btsx?\b/i,
  JavaScript: /\bjavascript\b|\bnode(?:\.js)?\b/i,
  Python: /\bpython\b|django|fastapi|flask/i,
  Go: /\bgolang\b|\bgo\b/i,
  Rust: /\brust\b/i,
  Docker: /\bdocker\b|compose/i,
  PostgreSQL: /postgres|postgresql/i,
  MongoDB: /mongodb|mongo\b/i,
  Tailwind: /tailwind/i,
  Prisma: /prisma/i,
  GraphQL: /graphql/i,
};

const ARCH_PATTERNS: Record<string, RegExp> = {
  "API layer": /\bapi\b|rest|graphql|endpoint/i,
  Authentication: /auth|oauth|jwt|session/i,
  "Database model": /database|schema|migration|postgres|mongodb|sqlite/i,
  "Realtime flow": /websocket|socket|realtime|stream/i,
  "CI/CD": /github actions|ci\/cd|pipeline|deploy/i,
  "Component UI": /component|storybook|design system|tailwind/i,
  "CLI workflow": /\bcli\b|command line|terminal/i,
  "Mobile client": /android|ios|react native|flutter|capacitor/i,
};

export async function getReadmeInsight(repo: GhRepo): Promise<RepoInsight | null> {
  const [owner, name] = repo.full_name.split("/");
  const readme = await ghFetch<GhReadme>(
    `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}/readme`
  );
  if (!readme) return null;

  const raw = decodeReadme(readme);
  const cleaned = cleanReadmeText(raw);
  if (!cleaned) return null;

  const technologies = [
    ...new Set([
      ...pickMatches(raw, TECH_PATTERNS),
      ...(repo.language ? [repo.language] : []),
      ...repo.topics.slice(0, 4),
    ]),
  ].slice(0, 7);
  const architecture = pickMatches(raw, ARCH_PATTERNS).slice(0, 5);
  const words = cleaned.split(" ").slice(0, 34).join(" ");
  const summary =
    cleaned.length > words.length
      ? `${words.replace(/[.,;:]+$/, "")}...`
      : words;

  return {
    summary,
    technologies,
    architecture,
    role: inferProjectRole(repo, raw),
    sourceUrl: readme.html_url,
  };
}

export async function getReadmeInsights(repos: GhRepo[]): Promise<RepoInsightMap> {
  const entries = await Promise.all(
    repos.slice(0, 30).map(async (repo) => [repo.full_name, await getReadmeInsight(repo)] as const)
  );
  return Object.fromEntries(entries.filter(([, insight]) => insight)) as RepoInsightMap;
}

function inferProjectRole(repo: GhRepo, readme: string): string {
  const text = `${repo.name} ${repo.description ?? ""} ${repo.topics.join(" ")} ${readme}`;
  if (/template|starter|boilerplate/i.test(text)) return "Starter/template for new projects";
  if (/library|package|sdk|plugin/i.test(text)) return "Reusable package or developer tooling";
  if (/dashboard|admin|crm|panel/i.test(text)) return "Product interface for daily operations";
  if (/api|backend|server|service/i.test(text)) return "Backend service with public integration points";
  if (/mobile|android|ios|flutter|react native/i.test(text)) return "Mobile application";
  if (/portfolio|landing|site|blog/i.test(text)) return "Public-facing web experience";
  return "Portfolio project showing product and engineering decisions";
}

export interface ActivityBucket {
  label: string;
  count: number;
  level: number;
}

export function buildActivityMap(repos: GhRepo[]): ActivityBucket[] {
  const now = new Date();
  const buckets = Array.from({ length: 12 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (11 - index), 1);
    return {
      key: `${date.getFullYear()}-${date.getMonth()}`,
      label: date.toLocaleDateString("ru-RU", { month: "short" }),
      count: 0,
      level: 0,
    };
  });
  const byKey = new Map(buckets.map((bucket) => [bucket.key, bucket]));

  for (const repo of repos) {
    const pushed = new Date(repo.pushed_at);
    const key = `${pushed.getFullYear()}-${pushed.getMonth()}`;
    const bucket = byKey.get(key);
    if (bucket) bucket.count += 1;
  }

  const max = Math.max(1, ...buckets.map((bucket) => bucket.count));
  return buckets.map((bucket) => ({
    label: bucket.label,
    count: bucket.count,
    level: Math.ceil((bucket.count / max) * 4),
  }));
}

export interface StackBenchmark {
  name: string;
  userPercent: number;
  benchmarkPercent: number;
}

const GLOBAL_STACK_BENCHMARK: Record<string, number> = {
  JavaScript: 40,
  TypeScript: 28,
  Python: 24,
  Java: 18,
  "C#": 14,
  PHP: 12,
  Go: 9,
  C: 8,
  "C++": 8,
  Rust: 5,
  Kotlin: 5,
  Swift: 4,
};

export function compareWithTypicalDeveloper(langs: LangStat[]): StackBenchmark[] {
  const names = new Set([
    ...langs.slice(0, 6).map((lang) => lang.name),
    ...Object.keys(GLOBAL_STACK_BENCHMARK).slice(0, 6),
  ]);
  return [...names]
    .map((name) => ({
      name,
      userPercent: langs.find((lang) => lang.name === name)?.percent ?? 0,
      benchmarkPercent: GLOBAL_STACK_BENCHMARK[name] ?? 6,
    }))
    .sort((a, b) => b.userPercent - a.userPercent || b.benchmarkPercent - a.benchmarkPercent)
    .slice(0, 8);
}

/* ---------- Demo URL ---------- */

export function demoUrl(repo: GhRepo, owner: string): string | null {
  if (repo.homepage) {
    return repo.homepage.startsWith("http")
      ? repo.homepage
      : `https://${repo.homepage}`;
  }
  if (repo.name.toLowerCase() === `${owner.toLowerCase()}.github.io`) {
    return `https://${repo.name}`;
  }
  if (repo.topics.includes("github-pages")) {
    return `https://${owner}.github.io/${repo.name}/`;
  }
  return null;
}

/* ---------- README generator ---------- */

export function buildReadme(user: GhUser, repos: GhRepo[]): string {
  const top = repos.slice(0, 12);
  const langs = aggregateLanguages(repos).slice(0, 6);
  const name = user.name ?? user.login;
  const lines: string[] = [];

  lines.push(`# Привет, я ${name} 👋`);
  lines.push("");
  if (user.bio) lines.push(`> ${user.bio}`, "");
  const facts: string[] = [];
  if (user.location) facts.push(`📍 ${user.location}`);
  if (user.company) facts.push(`🏢 ${user.company}`);
  facts.push(`📦 ${user.public_repos} публичных репозиториев`);
  facts.push(`👥 ${user.followers} подписчиков`);
  lines.push(facts.join(" · "), "");

  if (langs.length) {
    lines.push(`## 🛠 Технологии`, "");
    lines.push(langs.map((l) => `![${l.name}](https://img.shields.io/badge/-${encodeURIComponent(l.name)}-1f2937?style=flat-square)`).join(" "), "");
  }

  lines.push(`## 🚀 Избранные проекты`, "");
  lines.push(`| Проект | Описание | Язык | ⭐ |`);
  lines.push(`|---|---|---|---|`);
  for (const r of top) {
    const desc = describeRepo(r).replace(/\|/g, "\\|");
    lines.push(
      `| [${r.name}](${r.html_url}) | ${desc} | ${r.language ?? "—"} | ${r.stargazers_count} |`
    );
  }
  lines.push("");

  const demos = top
    .map((r) => ({ r, url: demoUrl(r, user.login) }))
    .filter((x): x is { r: GhRepo; url: string } => Boolean(x.url));
  if (demos.length) {
    lines.push(`## 🌐 Демо`, "");
    for (const { r, url } of demos) {
      lines.push(`- **${r.name}** — [${url}](${url})`);
    }
    lines.push("");
  }

  lines.push(`## 📫 Связаться`, "");
  lines.push(`- GitHub: [@${user.login}](${user.html_url})`);
  if (user.blog) {
    const blog = user.blog.startsWith("http") ? user.blog : `https://${user.blog}`;
    lines.push(`- Сайт: [${blog}](${blog})`);
  }
  if (user.twitter_username) {
    lines.push(`- X (Twitter): [@${user.twitter_username}](https://x.com/${user.twitter_username})`);
  }
  lines.push("");
  lines.push(`---`);
  lines.push("");
  lines.push(
    `*README сгенерирован автоматически сервисом **One Click Portfolio** — ${new Date().toISOString().slice(0, 10)}*`
  );
  lines.push("");
  return lines.join("\n");
}
