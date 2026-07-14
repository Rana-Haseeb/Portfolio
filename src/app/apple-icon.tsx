import { ImageResponse } from "next/og";

// See opengraph-image.tsx — edge runtime sidesteps the @vercel/og font-path bug.
export const runtime = "edge";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// Apple touch icon — generated as a real PNG at build time.
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0d0d0f",
          color: "#f4f1ea",
          fontSize: 96,
          fontWeight: 800,
          fontFamily: "Georgia, serif",
          borderRadius: 36,
        }}
      >
        R<span style={{ color: "#e0402f" }}>H</span>
      </div>
    ),
    { ...size }
  );
}
