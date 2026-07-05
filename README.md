# One Click Portfolio ⚡

Demo: https://one-click-portfolio-tau.vercel.app/

A GitHub-based portfolio in a single click. Enter your username and get a ready-made page:

- 🗂 **Portfolio** — a page featuring all public projects (forks and archives hidden; sorted by "relevance": stars, forks, recency, and presence of a demo);
- ✍️ **Project descriptions** — if a repository lacks a description, one is auto-generated based on the name, language, topics, and creation date;
- 📄 **README** — a ready-to-use profile `README.md` (for the `username/username` repository): download, copy, or view;
- 🃏 **Cards** — repository cards displaying project type, topics, language, and statistics;
- 🌐 **Demos** — automatic detection of live demos (repository homepage, `*.github.io`, or the `github-pages` topic);
- 👤 **Author page** — avatar, bio, location, contact details, aggregate statistics, and a technology breakdown.

## Launch

```bash
npm install
npm run dev
```

Open http://localhost:3000, enter your GitHub username — and you're all set.

## Token (optional)

Without a token, the public GitHub API allows 60 requests per hour per IP address. To increase the limit to 5,000 per hour, create a [personal access token](https://github.com/settings/tokens) (with no specific permissions—read-only access to public data is sufficient) and add it to `.env.local`:

```
GITHUB_TOKEN=ghp_xxxxxxxxxxxx
```

## Stack

- Next.js (App Router, Server Components) + TypeScript
- Tailwind CSS v4
- GitHub REST API (30-minute response caching via `revalidate`)

## Structure

```
src/
  lib/github.ts                 # GitHub API client, auto descriptions, README generator, demo links
  app/page.tsx                  # landing page with GitHub username form
  app/u/[username]/page.tsx     # portfolio page
  app/api/readme/[username]/    # README.md generation, preview, download
  components/                   # ProjectCard, LanguageBar, ReadmeActions
```
