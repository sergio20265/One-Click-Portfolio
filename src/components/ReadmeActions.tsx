"use client";

import { useState } from "react";

export default function ReadmeActions({ username }: { username: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    const res = await fetch(`/api/readme/${encodeURIComponent(username)}`);
    if (!res.ok) return;
    await navigator.clipboard.writeText(await res.text());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="flex flex-wrap gap-3">
      <a
        href={`/api/readme/${encodeURIComponent(username)}?download=1`}
        className="rounded-xl px-5 py-2.5 text-sm font-semibold bg-gradient-to-r from-accent to-accent-2 text-[#0b0f1a] hover:opacity-90 transition-opacity"
      >
        📄 Скачать README.md
      </a>
      <button
        onClick={copy}
        className="rounded-xl px-5 py-2.5 text-sm font-semibold border border-card-border bg-card hover:border-accent transition-colors"
      >
        {copied ? "✅ Скопировано!" : "📋 Скопировать"}
      </button>
      <a
        href={`/api/readme/${encodeURIComponent(username)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-xl px-5 py-2.5 text-sm font-semibold border border-card-border bg-card hover:border-accent transition-colors"
      >
        👁 Просмотр
      </a>
    </div>
  );
}
