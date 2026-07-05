import { ImageResponse } from "next/og";
import { aggregateLanguages, getRepos, getUser } from "@/lib/github";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

type Props = { params: Promise<{ username: string }> };

export default async function Image({ params }: Props) {
  const { username } = await params;
  const [user, repos] = await Promise.all([getUser(username), getRepos(username)]);
  const langs = aggregateLanguages(repos).slice(0, 4);
  const displayName = user?.name ?? username;
  const stars = repos.reduce((sum, repo) => sum + repo.stargazers_count, 0);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0b0f1a",
          color: "#e7ecf5",
          padding: "72px",
          fontFamily: "Inter, Arial, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          {user?.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.avatar_url}
              alt=""
              width={132}
              height={132}
              style={{ borderRadius: 28, border: "2px solid #223052" }}
            />
          ) : null}
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ color: "#22d3ee", fontSize: 30, fontFamily: "monospace" }}>
              @{username}
            </div>
            <div style={{ fontSize: 66, fontWeight: 800, lineHeight: 1.05 }}>
              {displayName}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 20 }}>
          <Metric label="Projects" value={repos.length} />
          <Metric label="Stars" value={stars} />
          <Metric label="Followers" value={user?.followers ?? 0} />
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
          {langs.length > 0 ? (
            langs.map((lang) => (
              <div
                key={lang.name}
                style={{
                  padding: "12px 18px",
                  borderRadius: 14,
                  border: "1px solid #223052",
                  background: "#121828",
                  fontSize: 28,
                }}
              >
                {lang.name} {lang.percent.toFixed(0)}%
              </div>
            ))
          ) : (
            <div style={{ color: "#8b96ad", fontSize: 28 }}>
              GitHub portfolio generated in one click
            </div>
          )}
        </div>
      </div>
    ),
    size
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        minWidth: 190,
        padding: "22px 26px",
        borderRadius: 22,
        border: "1px solid #223052",
        background: "#121828",
      }}
    >
      <div style={{ color: "#22d3ee", fontSize: 44, fontWeight: 800 }}>{value}</div>
      <div style={{ color: "#8b96ad", fontSize: 22 }}>{label}</div>
    </div>
  );
}
