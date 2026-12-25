import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

/**
 * Link preview card (Open Graph image): what WhatsApp, LinkedIn, X, Slack and iMessage show when someone shares a
 * RankFix link. Next serves it at /opengraph-image and adds the og:image / twitter:image tags to every page that has
 * no image of its own. 1200×630 is the size every platform crops cleanly; keep the file small (WhatsApp skips large ones).
 * Rows in the product mock are illustrative, not claims.
 */
export const alt = "RankFix AI: find the pages close to ranking in Google Search Console and fix them";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// App palette, dark theme (app/globals.css). ImageResponse cannot read CSS variables, so the values are repeated here.
const C = {
  paper: "#0a0a0a",
  card: "#111113",
  raised: "#18181b",
  ink: "#fafafa",
  ink2: "#d4d4d8",
  ink3: "#a1a1aa",
  faint: "#71717a",
  line: "#232326",
  brand: "#34d399",
  red: "#f87171",
  amber: "#fbbf24",
  blue: "#60a5fa",
  green: "#34d399",
};

const tint = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

const ROWS = [
  { path: "/blog/seo-checklist", pos: "11.2", label: "Close to page one", tone: C.amber },
  { path: "/guides/keyword-research", pos: "8.7", label: "Title too long", tone: C.red },
  { path: "/blog/internal-links", pos: "14.5", label: "Add FAQ section", tone: C.blue },
  { path: "/features", pos: "3.1", label: "Passed", tone: C.green },
];

export default async function OpengraphImage() {
  const [regular, semibold, mono] = await Promise.all([
    readFile(join(process.cwd(), "assets/fonts/geist-400.woff")),
    readFile(join(process.cwd(), "assets/fonts/geist-600.woff")),
    readFile(join(process.cwd(), "assets/fonts/geist-mono-500.woff")),
  ]);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: C.paper, color: C.ink, fontFamily: "Geist", position: "relative", overflow: "hidden" }}>
        {/* Emerald hairline across the top edge */}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 4, background: C.brand, display: "flex" }} />

        {/* Left: brand, headline, proof points */}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "68px 0 64px 72px", width: 640 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <Mark />
            <div style={{ display: "flex", fontSize: 32, fontWeight: 600, letterSpacing: -1.4 }}>
              RankFix<span style={{ color: C.brand, marginLeft: 9 }}>AI</span>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", flexDirection: "column", fontSize: 68, fontWeight: 600, letterSpacing: -3.4, lineHeight: 1.04 }}>
              <span>Find the pages</span>
              <span style={{ color: C.brand }}>close to ranking.</span>
            </div>
            <div style={{ display: "flex", marginTop: 24, fontSize: 26, color: C.ink3, lineHeight: 1.4, letterSpacing: -0.4, maxWidth: 540 }}>
              Search Console evidence, a full site audit, and fixes you approve before they go live.
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {["Search Console", "Site audit", "Human approval"].map((t) => (
              <div key={t} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 14px", borderRadius: 999, border: `1px solid ${C.line}`, background: C.card, fontSize: 18, color: C.ink2 }}>
                <Check />
                {t}
              </div>
            ))}
          </div>
        </div>

        {/* Right: product window, bleeding off the right edge */}
        <div
          style={{
            position: "absolute",
            left: 700,
            top: 92,
            width: 600,
            height: 446,
            display: "flex",
            flexDirection: "column",
            borderRadius: 20,
            border: `1px solid ${C.line}`,
            background: C.card,
            boxShadow: "0 40px 90px rgba(0,0,0,0.8)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "16px 20px", borderBottom: `1px solid ${C.line}` }}>
            {[C.line, C.line, C.line].map((c, i) => (
              <div key={i} style={{ width: 11, height: 11, borderRadius: 99, background: c, display: "flex" }} />
            ))}
            <div style={{ display: "flex", marginLeft: 14, fontFamily: "Geist Mono", fontSize: 14, color: C.faint }}>rankfix.vrumo.in/dashboard</div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 20, padding: "22px 24px 18px" }}>
            <Ring value={82} />
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <div style={{ display: "flex", fontSize: 15, color: C.ink3, textTransform: "uppercase", letterSpacing: 1.4 }}>Site health</div>
              <div style={{ display: "flex", fontSize: 24, fontWeight: 600, letterSpacing: -0.6 }}>Pages close to page one</div>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", padding: "0 16px", gap: 8 }}>
            {ROWS.map((r) => (
              <div key={r.path} style={{ display: "flex", alignItems: "center", padding: "13px 14px", borderRadius: 12, background: C.raised, border: `1px solid ${C.line}` }}>
                <div style={{ display: "flex", width: 236, fontFamily: "Geist Mono", fontSize: 15, color: C.ink2 }}>{r.path}</div>
                <div style={{ display: "flex", width: 76, fontSize: 15, color: C.ink3 }}>#{r.pos}</div>
                <div
                  style={{
                    display: "flex",
                    padding: "4px 11px",
                    borderRadius: 999,
                    fontSize: 14,
                    color: r.tone,
                    background: tint(r.tone, 0.12),
                    border: `1px solid ${tint(r.tone, 0.32)}`,
                  }}
                >
                  {r.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Geist", data: regular, weight: 400, style: "normal" },
        { name: "Geist", data: semibold, weight: 600, style: "normal" },
        { name: "Geist Mono", data: mono, weight: 500, style: "normal" },
      ],
    },
  );
}

/** components/landing/logo.tsx LogoMark, at preview size. */
function Mark() {
  return (
    <svg width="44" height="44" viewBox="0 0 32 32">
      <rect x="0.5" y="0.5" width="31" height="31" rx="8" fill="none" stroke={C.ink} strokeOpacity="0.35" />
      <rect x="7" y="17" width="4" height="8" rx="1.5" fill={C.ink} opacity="0.45" />
      <rect x="14" y="12" width="4" height="13" rx="1.5" fill={C.ink} opacity="0.7" />
      <path d="M20.5 13.5l2.6 2.6 5-6.1" fill="none" stroke={C.brand} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="21" y="18" width="4" height="7" rx="1.5" fill={C.ink} />
    </svg>
  );
}

function Check() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24">
      <path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke={C.brand} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Score ring, amber band (70–89) as in components/score.tsx. */
function Ring({ value }: { value: number }) {
  const r = 26;
  const len = 2 * Math.PI * r;
  return (
    <div style={{ display: "flex", position: "relative", width: 64, height: 64, alignItems: "center", justifyContent: "center" }}>
      <svg width="64" height="64" viewBox="0 0 64 64" style={{ position: "absolute", top: 0, left: 0 }}>
        <circle cx="32" cy="32" r={r} fill="none" stroke={C.line} strokeWidth="6" />
        <circle
          cx="32"
          cy="32"
          r={r}
          fill="none"
          stroke={C.amber}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={`${(len * value) / 100} ${len}`}
          transform="rotate(-90 32 32)"
        />
      </svg>
      <div style={{ display: "flex", fontSize: 20, fontWeight: 600 }}>{value}</div>
    </div>
  );
}
