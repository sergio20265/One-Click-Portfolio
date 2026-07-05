import Link from "next/link";

export default function NotFound() {
  return (
    <main className="glow flex-1 flex flex-col items-center justify-center px-4 py-24 text-center">
      <div className="text-6xl">🔍</div>
      <h1 className="mt-4 text-3xl font-bold">Пользователь не найден</h1>
      <p className="mt-2 text-muted max-w-md">
        Такого аккаунта на GitHub нет, либо превышен лимит запросов к API.
        Проверьте ник и попробуйте ещё раз.
      </p>
      <Link
        href="/"
        className="mt-8 rounded-xl px-6 py-3 font-semibold bg-gradient-to-r from-accent to-accent-2 text-[#0b0f1a] hover:opacity-90 transition-opacity"
      >
        ← На главную
      </Link>
    </main>
  );
}
