/**
 * Central site configuration.
 * Everything that appears in metadata, the nav, and the footer flows from here,
 * so you only have to edit one file to rebrand the whole portfolio.
 */

const FALLBACK_URL = "https://portfolio-omega-ten-84.vercel.app";

/**
 * Normalize NEXT_PUBLIC_SITE_URL so a build can never crash on a malformed
 * value. Adds https:// if the protocol is missing (e.g. "ranahaseeb.vercel.app"),
 * strips trailing slashes, and falls back to a safe default if it's still
 * invalid. This is what `new URL(site.url)` (metadataBase) depends on.
 */
function resolveSiteUrl(raw?: string): string {
  if (!raw || !raw.trim()) return FALLBACK_URL;
  let value = raw.trim().replace(/\/+$/, "");
  if (!/^https?:\/\//i.test(value)) value = `https://${value}`;
  try {
    return new URL(value).origin;
  } catch {
    return FALLBACK_URL;
  }
}

export const site = {
  name: "Rana Muhammad Haseeb Khan",
  shortName: "Rana Haseeb",
  initials: "RH",
  role: "Software Engineer",
  // Rotating roles shown in the hero.
  roles: [
    "Software Engineer",
    "Full-Stack Developer",
    "AI / ML Enthusiast",
    "MERN · Next.js Dev",
    "C++ & DSA Problem Solver",
  ],
  tagline:
    "Building & shipping real-world products — from AI systems to full-stack web apps.",
  description:
    "Software Engineer & AI/ML enthusiast building full-stack products with the MERN stack, Next.js, and Python. I turn ideas into shipped, real-world software.",
  email: "ranahaseeb92029@gmail.com",
  location: "Pakistan",
  timezone: "Asia/Karachi",
  timezoneLabel: "PKT",
  availability: "Open to internships, freelance & interesting collaborations",
  // Update this to your deployed domain.
  url: resolveSiteUrl(process.env.NEXT_PUBLIC_SITE_URL),
  socials: {
    github: "https://github.com/Rana-Haseeb",
    linkedin: "https://www.linkedin.com/in/rana-muhammad-haseeb-khan/",
    email: "mailto:ranahaseeb92029@gmail.com",
  },
  resume: "/resume.pdf",
  stats: [
    { value: "27+", label: "Public repositories" },
    { value: "15+", label: "Products shipped" },
    { value: "6+", label: "Live deployments" },
    { value: "∞", label: "Cups of Coffee" },
  ],
} as const;

export type Site = typeof site;

export const navLinks = [
  { label: "Home", href: "#home", id: "home" },
  { label: "About", href: "#about", id: "about" },
  { label: "Work", href: "#work", id: "work" },
  { label: "Skills", href: "#skills", id: "skills" },
  { label: "Journey", href: "#journey", id: "journey" },
  { label: "Contact", href: "#contact", id: "contact" },
] as const;
