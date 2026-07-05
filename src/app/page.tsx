"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const FEATURES = [
  { icon: "🗂", title: "Портфолио", text: "Готовая страница со всеми вашими проектами" },
  { icon: "✍️", title: "Описания проектов", text: "Автоописание по языку, темам и метаданным репозитория" },
  { icon: "📄", title: "README", text: "Профильный README.md — скачайте или скопируйте" },
  { icon: "🃏", title: "Карточки", text: "Красивые карточки репозиториев со статистикой" },
  { icon: "🌐", title: "Демо", text: "Автопоиск живых демо: homepage и GitHub Pages" },
  { icon: "👤", title: "Страница автора", text: "Аватар, биография, контакты и статистика профиля" },
];

export default function Home() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const u = username.trim().replace(/^@/, "");
    if (!u) return;
    setLoading(true);
    router.push(`/u/${encodeURIComponent(u)}`);
  }

  return (
    <main className="glow flex-1 flex flex-col items-center px-4 py-16 sm:py-24">
      <div className="max-w-3xl w-full text-center">
        <span className="inline-block text-xs font-mono tracking-widest uppercase text-accent-2 border border-card-border rounded-full px-4 py-1.5 mb-6">
          One Click Portfolio
        </span>
        <h1 className="text-4xl sm:text-6xl font-bold leading-tight">
          Портфолио из GitHub{" "}
          <span className="bg-gradient-to-r from-accent to-accent-2 bg-clip-text text-transparent">
            в один клик
          </span>
        </h1>
        <p className="mt-5 text-lg text-muted max-w-xl mx-auto">
          Введите ник на GitHub — и получите готовое портфолио: карточки
          проектов, автоописания, README, демо и страницу автора.
        </p>

        <form
          onSubmit={submit}
          className="mt-10 flex flex-col sm:flex-row gap-3 max-w-xl mx-auto"
        >
          <div className="flex-1 flex items-center gap-2 bg-card border border-card-border rounded-xl px-4 py-3 focus-within:border-accent transition-colors">
            <span className="text-muted font-mono">github.com/</span>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="username"
              autoFocus
              spellCheck={false}
              className="flex-1 bg-transparent outline-none font-mono placeholder:text-muted/50"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !username.trim()}
            className="rounded-xl px-8 py-3 font-semibold bg-gradient-to-r from-accent to-accent-2 text-[#0b0f1a] disabled:opacity-50 hover:opacity-90 transition-opacity"
          >
            {loading ? "Собираем…" : "Создать ✨"}
          </button>
        </form>
        <p className="mt-3 text-sm text-muted">
          Например:{" "}
          {["vercel", "torvalds", "sindresorhus"].map((u) => (
            <button
              key={u}
              onClick={() => router.push(`/u/${u}`)}
              className="font-mono text-accent hover:underline mx-1"
            >
              {u}
            </button>
          ))}
        </p>
      </div>

      <div className="mt-20 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 max-w-4xl w-full">
        {FEATURES.map((f) => (
          <div
            key={f.title}
            className="card-hover bg-card border border-card-border rounded-2xl p-5 text-left"
          >
            <div className="text-2xl">{f.icon}</div>
            <h3 className="mt-2 font-semibold">{f.title}</h3>
            <p className="mt-1 text-sm text-muted">{f.text}</p>
          </div>
        ))}
      </div>

      <footer className="mt-20 text-sm text-muted">
        Работает на публичном GitHub API · токен не требуется
      </footer>
    </main>
  );
}
