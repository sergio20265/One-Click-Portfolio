import { NextRequest, NextResponse } from "next/server";
import { buildReadme, getRepos, getUser } from "@/lib/github";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  const { username } = await params;
  const [user, repos] = await Promise.all([
    getUser(username),
    getRepos(username),
  ]);
  if (!user) {
    return NextResponse.json(
      { error: "Пользователь не найден" },
      { status: 404 }
    );
  }

  const markdown = buildReadme(user, repos);
  const download = req.nextUrl.searchParams.get("download") === "1";

  return new NextResponse(markdown, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      ...(download
        ? { "Content-Disposition": 'attachment; filename="README.md"' }
        : {}),
    },
  });
}
