import { ImageResponse } from "next/og";
import { site } from "@/data/site";

// Edge runtime inlines the default font, avoiding a filesystem font-path bug in
// @vercel/og when the project path contains spaces (Windows). Also faster.
export const runtime = "edge";

export const alt = `${site.name} — ${site.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Social share card — a real 1200×630 PNG generated at build time, so
 * OpenGraph / Twitter previews always have a proper image with no static asset
 * to maintain.
 */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0d0d0f",
          padding: "72px 80px",
          fontFamily: "Georgia, serif",
        }}
      >
        {/* subtle border frame */}
        <div
          style={{
            position: "absolute",
            top: 32,
            left: 32,
            right: 32,
            bottom: 32,
            border: "1px solid #2a2a2f",
          }}
        />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 72,
              height: 72,
              border: "2px solid #2a2a2f",
              color: "#f4f1ea",
              fontSize: 34,
              fontWeight: 800,
            }}
          >
            R<span style={{ color: "#e0402f" }}>H</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, color: "#a1a1aa", fontSize: 22, letterSpacing: 4 }}>
            <div style={{ width: 12, height: 12, borderRadius: 12, background: "#e0402f" }} />
            OPEN TO WORK
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ color: "#a1a1aa", fontSize: 28, marginBottom: 12 }}>
            {site.name}
          </div>
          <div
            style={{
              display: "flex",
              color: "#f4f1ea",
              fontSize: 118,
              fontWeight: 800,
              lineHeight: 1,
              letterSpacing: -4,
            }}
          >
            Engineer.&nbsp;Builder.&nbsp;
            <span style={{ color: "#e0402f" }}>Shipper.</span>
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", color: "#6b6b73", fontSize: 24, letterSpacing: 2 }}>
          <span>Full-Stack · AI / ML · MERN · Next.js</span>
          <span>github.com/Rana-Haseeb</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
