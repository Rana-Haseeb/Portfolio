import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Hanken_Grotesk, JetBrains_Mono } from "next/font/google";
import { site } from "@/data/site";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { Grain } from "@/components/ui/Grain";
import { Cursor } from "@/components/ui/Cursor";
import { ScrollProgress } from "@/components/ui/ScrollProgress";
import { Preloader } from "@/components/ui/Preloader";
import "./globals.css";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["400", "600", "700", "800"],
  display: "swap",
});

const body = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500", "700"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0d0d0f" },
    { media: "(prefers-color-scheme: light)", color: "#f4f1e9" },
  ],
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} — ${site.role}`,
    template: `%s — ${site.shortName}`,
  },
  description: site.description,
  applicationName: site.shortName,
  authors: [{ name: site.name, url: site.socials.github }],
  creator: site.name,
  publisher: site.name,
  keywords: [
    "Rana Muhammad Haseeb Khan",
    "Rana Haseeb",
    "Software Engineer",
    "Full-Stack Developer",
    "MERN Stack Developer",
    "Next.js Developer",
    "AI ML Engineer",
    "React Developer",
    "Portfolio",
    "Pakistan Developer",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: site.url,
    siteName: site.shortName,
    title: `${site.name} — ${site.role}`,
    description: site.description,
    // og:image is provided automatically by src/app/opengraph-image.tsx
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} — ${site.role}`,
    description: site.description,
    // twitter:image falls back to the generated opengraph-image
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  // Favicon (icon.svg), apple-touch-icon (apple-icon.tsx) and manifest
  // (manifest.ts) are wired up automatically by their file conventions.
  category: "technology",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  alternateName: site.shortName,
  jobTitle: site.role,
  description: site.description,
  email: site.email,
  url: site.url,
  image: `${site.url}/opengraph-image`,
  sameAs: [site.socials.github, site.socials.linkedin],
  knowsAbout: [
    "Software Engineering",
    "Full-Stack Development",
    "MERN Stack",
    "Next.js",
    "Artificial Intelligence",
    "Machine Learning",
    "C++",
    "Data Structures and Algorithms",
  ],
  address: {
    "@type": "PostalAddress",
    addressCountry: site.location,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${display.variable} ${body.variable} ${mono.variable} font-body antialiased`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <ThemeProvider>
          <Preloader />
          <Grain />
          <ScrollProgress />
          <Cursor />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
