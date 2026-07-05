"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type IconName = "folder" | "wand" | "file" | "layers" | "globe" | "user" | "github" | "arrow";

const FEATURES: Array<{ icon: IconName; title: string; text: string }> = [
  {
    icon: "folder",
    title: "Портфолио",
    text: "Публичные проекты, отсортированные по звёздам, свежести и наличию демо.",
  },
  {
    icon: "wand",
    title: "Умные описания",
    text: "README, topics и метаданные превращаются в аккуратные project summaries.",
  },
  {
    icon: "file",
    title: "Profile README",
    text: "Готовый markdown-профиль можно скачать, скопировать или открыть отдельно.",
  },
  {
    icon: "layers",
    title: "Стек и фильтры",
    text: "Поиск по технологиям, языкам, темам и архитектурным сигналам.",
  },
  {
    icon: "globe",
    title: "Демо-ссылки",
    text: "Homepage, GitHub Pages и live-проекты вытягиваются автоматически.",
  },
  {
    icon: "user",
    title: "Профиль автора",
    text: "Аватар, bio, статистика, активность и сравнение технологического стека.",
  },
];

const EXAMPLES = ["vercel", "torvalds", "sindresorhus"];

export default function Home() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const value = username.trim().replace(/^@/, "");
    if (!value) return;
    setLoading(true);
    router.push(`/u/${encodeURIComponent(value)}`);
  }

  return (
    <main className="min-h-screen overflow-hidden px-5 py-8 sm:px-8 lg:px-12">
      <section className="mx-auto grid min-h-[calc(100vh-64px)] w-full max-w-7xl items-center gap-12 lg:grid-cols-[minmax(0,0.95fr)_minmax(420px,1fr)]">
        <div className="relative z-10">
          <div className="mb-8 inline-flex items-center gap-3 rounded-full bg-surface-soft px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-accent-2 shadow-soft">
            <Icon name="github" className="h-4 w-4" />
            One Click Portfolio
          </div>

          <h1 className="max-w-4xl text-5xl font-black leading-[0.94] tracking-tight text-foreground sm:text-7xl lg:text-8xl">
            GitHub-портфолио без ручной сборки
          </h1>

          <p className="mt-7 max-w-2xl text-lg leading-8 text-muted sm:text-xl">
            Вставь никнейм, а сервис соберёт страницу с проектами, стеком, README-резюме,
            демо-ссылками и статистикой активности.
          </p>

          <form
            onSubmit={submit}
            className="mt-10 flex max-w-2xl flex-col gap-3 rounded-[2rem] bg-surface p-2 shadow-panel sm:flex-row"
          >
            <label className="flex min-h-14 flex-1 items-center gap-3 px-4">
              <Icon name="github" className="h-5 w-5 text-accent-2" />
              <span className="hidden font-mono text-sm text-muted sm:inline">github.com/</span>
              <input
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="username"
                autoFocus
                spellCheck={false}
                className="min-w-0 flex-1 bg-transparent font-mono text-base outline-none placeholder:text-muted/45"
              />
            </label>
            <button
              type="submit"
              disabled={loading || !username.trim()}
              className="inline-flex min-h-14 items-center justify-center gap-2 rounded-[1.5rem] bg-accent px-7 font-bold text-background shadow-button transition duration-200 hover:-translate-y-0.5 hover:bg-accent-2 disabled:translate-y-0 disabled:opacity-50"
            >
              {loading ? "Собираем" : "Создать"}
              <Icon name="arrow" className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-5 flex flex-wrap items-center gap-2 text-sm text-muted">
            <span>Примеры:</span>
            {EXAMPLES.map((example) => (
              <button
                key={example}
                onClick={() => router.push(`/u/${example}`)}
                className="rounded-full bg-surface-soft px-3 py-1 font-mono text-accent transition hover:bg-surface"
              >
                {example}
              </button>
            ))}
          </div>
        </div>

        <div className="relative">
          <div className="relative rounded-[2.25rem] bg-surface p-4 shadow-panel">
            <div className="rounded-[1.75rem] bg-background/70 p-5 shadow-inner-panel">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <div className="text-xs uppercase tracking-[0.22em] text-muted">Live preview</div>
                  <div className="mt-1 text-xl font-bold">sergio20265</div>
                </div>
                <div className="rounded-full bg-accent-2/15 px-3 py-1 text-sm font-semibold text-accent-2">
                  7 projects
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {["TypeScript", "React", "PHP", "Kotlin"].map((tech, index) => (
                  <div key={tech} className="rounded-3xl bg-surface-soft p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="font-semibold">{tech}</div>
                      <div className="text-sm text-muted">{[58, 24, 12, 6][index]}%</div>
                    </div>
                    <div className="mt-4 h-2 overflow-hidden rounded-full bg-background">
                      <div
                        className="h-full rounded-full bg-accent-2"
                        style={{ width: `${[58, 24, 12, 6][index]}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 rounded-3xl bg-surface-soft p-5">
                <div className="flex items-center gap-3">
                  <Icon name="wand" className="h-5 w-5 text-accent-2" />
                  <div className="font-semibold">README summary</div>
                </div>
                <p className="mt-3 text-sm leading-6 text-muted">
                  Visual builder, mobile journals, templates and GitHub Pages demos are grouped
                  into a compact portfolio with stack-aware filtering.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto mb-20 grid w-full max-w-7xl gap-4 md:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((feature) => (
          <article
            key={feature.title}
            className="group rounded-[1.75rem] bg-surface-soft p-6 shadow-feature transition duration-200 hover:-translate-y-1 hover:bg-surface"
          >
            <div className="mb-5 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-background text-accent-2 shadow-soft">
              <Icon name={feature.icon} className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-bold">{feature.title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted">{feature.text}</p>
          </article>
        ))}
      </section>
    </main>
  );
}

function Icon({ name, className = "" }: { name: IconName; className?: string }) {
  const icons: Record<IconName, string> = {
    folder:
      "M64 480h384c35.3 0 64-28.7 64-64V160c0-35.3-28.7-64-64-64H288l-64-64H64C28.7 32 0 60.7 0 96v320c0 35.3 28.7 64 64 64z",
    wand:
      "M96 64l32 64 64 32-64 32-32 64-32-64-64-32 64-32 32-64zm320 0l16 32 32 16-32 16-16 32-16-32-32-16 32-16 16-32zM320 256l32 64 64 32-64 32-32 64-32-64-64-32 64-32 32-64zm151-85l-14-14c-12.5-12.5-32.8-12.5-45.3 0L58.7 510c-12.5 12.5-12.5 32.8 0 45.3l14 14c12.5 12.5 32.8 12.5 45.3 0L471 216.3c12.5-12.5 12.5-32.8 0-45.3z",
    file:
      "M64 0C28.7 0 0 28.7 0 64v384c0 35.3 28.7 64 64 64h288c35.3 0 64-28.7 64-64V160L256 0H64zm192 48l112 112H256V48zM96 288h224v32H96v-32zm0 80h224v32H96v-32z",
    layers:
      "M232.5 5.2c14.8-6.9 32-6.9 46.8 0l208 96c18.6 8.6 18.6 35 0 43.6l-208 96c-14.8 6.9-32 6.9-46.8 0l-208-96c-18.6-8.6-18.6-35 0-43.6l208-96zm254.8 183.6c18.6 8.6 18.6 35 0 43.6l-208 96c-14.8 6.9-32 6.9-46.8 0l-208-96c-18.6-8.6-18.6-35 0-43.6l30.8-14.2 177.2 81.8c14.8 6.9 32 6.9 46.8 0l177.2-81.8 30.8 14.2zm0 96c18.6 8.6 18.6 35 0 43.6l-208 96c-14.8 6.9-32 6.9-46.8 0l-208-96c-18.6-8.6-18.6-35 0-43.6l30.8-14.2 177.2 81.8c14.8 6.9 32 6.9 46.8 0l177.2-81.8 30.8 14.2z",
    globe:
      "M352 256c0 22.2-1.2 43.6-3.4 64H163.4c-2.2-20.4-3.4-41.8-3.4-64s1.2-43.6 3.4-64h185.2c2.2 20.4 3.4 41.8 3.4 64zM503.9 192c5.3 20.5 8.1 41.9 8.1 64s-2.8 43.5-8.1 64H397c2-20.7 3-42.1 3-64s-1-43.3-3-64h106.9zM256 512c-38.6 0-74.1-43.8-92.3-112h184.6C330.1 468.2 294.6 512 256 512zM147.8 320H8.1C2.8 299.5 0 278.1 0 256s2.8-43.5 8.1-64h139.7c-2 20.7-3 42.1-3 64s1 43.3 3 64zM256 0c38.6 0 74.1 43.8 92.3 112H163.7C181.9 43.8 217.4 0 256 0z",
    user:
      "M224 256A128 128 0 1 0 224 0a128 128 0 1 0 0 256zm-45.7 48C79.8 304 0 383.8 0 482.3C0 498.7 13.3 512 29.7 512h388.6c16.4 0 29.7-13.3 29.7-29.7C448 383.8 368.2 304 269.7 304h-91.4z",
    github:
      "M165.9 397.4c0 2-2.3 3.6-5.2 3.6-3.3.3-5.6-1.3-5.6-3.6 0-2 2.3-3.6 5.2-3.6 3-.3 5.6 1.3 5.6 3.6zm-31.1-4.5c-.7 2 1.3 4.3 4.3 4.9 2.6 1 5.6 0 6.2-2s-1.3-4.3-4.3-5.2c-2.6-.7-5.5.3-6.2 2.3zm44.2-1.7c-2.9.7-4.9 2.6-4.6 4.9.3 2 2.9 3.3 5.9 2.6 2.9-.7 4.9-2.6 4.6-4.6-.3-1.9-3-3.2-5.9-2.9zM244.8 8C106.1 8 0 113.3 0 252c0 110.9 69.8 205.8 169.5 239.2 12.8 2.3 17.3-5.6 17.3-12.1 0-6.2-.3-40.4-.3-61.4 0 0-70 15-84.7-29.8 0 0-11.4-29.1-27.8-36.6 0 0-22.9-15.7 1.6-15.4 0 0 24.9 2 38.6 25.8 21.9 38.6 58.6 27.5 72.9 20.9 2.3-16 8.8-27.1 16-33.7-55.9-6.2-112.3-14.3-112.3-110.5 0-27.5 7.6-41.3 23.6-58.9-2.6-6.5-11.1-33.3 2.6-67.9 20.9-6.5 69 27 69 27 20-5.6 41.5-8.5 62.8-8.5s42.8 2.9 62.8 8.5c0 0 48.1-33.6 69-27 13.7 34.7 5.2 61.4 2.6 67.9 16 17.6 25.8 31.4 25.8 58.9 0 96.5-58.9 104.2-114.8 110.5 9.2 7.8 17 22.9 17 46.4 0 33.7-.3 75.5-.3 83.7 0 6.5 4.6 14.4 17.3 12.1C439.2 457.8 512 362.9 512 252 512 113.3 383.5 8 244.8 8z",
    arrow:
      "M502.6 278.6c12.5-12.5 12.5-32.8 0-45.3l-160-160c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L402.7 224H32c-17.7 0-32 14.3-32 32s14.3 32 32 32h370.7L297.4 393.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0l160-160z",
  };

  return (
    <svg className={className} viewBox="0 0 512 512" aria-hidden="true" fill="currentColor">
      <path d={icons[name]} />
    </svg>
  );
}
