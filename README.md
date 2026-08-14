<div align="center">

```
██████╗  █████╗ ███╗   ██╗ █████╗     ██╗  ██╗ █████╗ ███████╗███████╗███████╗██████╗
██╔══██╗██╔══██╗████╗  ██║██╔══██╗    ██║  ██║██╔══██╗██╔════╝██╔════╝██╔════╝██╔══██╗
██████╔╝███████║██╔██╗ ██║███████║    ███████║███████║███████╗█████╗  █████╗  ██████╔╝
██╔══██╗██╔══██║██║╚██╗██║██╔══██║    ██╔══██║██╔══██║╚════██║██╔══╝  ██╔══╝  ██╔══██╗
██║  ██║██║  ██║██║ ╚████║██║  ██║    ██║  ██║██║  ██║███████║███████╗███████╗██████╔╝
╚═╝  ╚═╝╚═╝  ╚═╝╚═╝  ╚═══╝╚═╝  ╚═╝    ╚═╝  ╚═╝╚═╝  ╚═╝╚══════╝╚══════╝╚══════╝╚═════╝
```

# `Engineer.` `Builder.` `Shipper.`

**A self-updating, AI-augmented personal portfolio.**
Rana Muhammad Haseeb Khan — Software Engineer · AI/ML Enthusiast · Full-Stack (MERN · Next.js) · C++ & DSA

<br/>

![Next.js](https://img.shields.io/badge/Next.js-14.2-000000?style=for-the-badge&logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-3.4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-11-0055FF?style=for-the-badge&logo=framer&logoColor=white)
![Groq](https://img.shields.io/badge/AI-Groq_gpt--oss--120b-e0402f?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-555?style=for-the-badge)

<br/>

**[◆ Live demo](https://ranahaseeb.vercel.app)** · **[GitHub](https://github.com/Rana-Haseeb)** · **[LinkedIn](https://www.linkedin.com/in/rana-muhammad-haseeb-khan/)**

<sub>A dark, editorial, brutalist-refined portfolio that keeps itself up to date by reading your GitHub — and polishes new work with AI.</sub>

</div>

---

## ✦ The idea

Most portfolios rot. You ship a new project, and your site still shows last year's. **This one doesn't.** It reads your GitHub live, counts your repos and deployments, shows what you're building right now, and runs new repositories through an LLM so they appear already written-up — no redeploy, no editing.

You maintain **three things**: your photo, your résumé, and one number. Everything else keeps itself current.

## 🔄 What updates itself (zero effort)

| On the site | Source | Refresh |
| --- | --- | --- |
| **Public repositories** stat | GitHub profile API | hourly |
| **Live deployments** stat | Count of repos with a Website URL | hourly |
| **"Currently building…"** line | Your most recently pushed repo | hourly |
| **Home "Things I've built"** (top 5) | GitHub + AI ranking | hourly |
| **`/work` "Top projects"** (top 9) | GitHub + AI ranking | hourly |
| **"Latest from GitHub"** feed (6 newest) | GitHub repos API | hourly |
| **AI titles, taglines, categories & stacks** | Groq LLM (gpt-oss-120b) | on repo change (cached) |

> Powered by Next.js **ISR** (`revalidate`) — the page regenerates in the background, so visitors always get an instant, current page.

### How projects are chosen

Nothing is hand-listed. Every repo is scored on **structured signals** (is it deployed? stars, recency, documentation, topics) blended with the LLM's **1-10 portfolio-worthiness rating**, which judges technical depth and separates real products from scripts and coursework. The highest scorers fill the home page and `/work`. Push something strong and it climbs in by itself.

## ✋ What you maintain (rarely)

- **`profile.jpg`** — your photo in `public/images/`
- **`resume.pdf`** — drop it in `/public`
- **"Products shipped"** stat — one hardcoded number in `src/app/page.tsx`
- *(optional)* `EXCLUDED` in `src/lib/showcase.ts` — repos you never want featured

## 🎩 Signature interactions

| Feature | What it does | Inspired by |
| --- | --- | --- |
| 🖼️ **Framed portrait** | Your image, shown as-is in a crimson-ticked frame, loaded from an external URL so it stays out of the repo. | Aanand Madhav |
| 🔍 **Skills magnifier** | A real glass lens that tracks your cursor and renders a live, aligned, zoomed clone of the grid beneath it. | Aayush Bharti |
| ⌨️ **Editorial layout** | Numbered project rows, oversized display type, an identity rail, mono technical labels. | Aaabaad Al Aziz |
| 🤖 **AI project write-ups** | New repos get a clean title, tagline, category & stack from an LLM — automatically. | — |

Plus: a percentage **preloader**, **magnetic** buttons, a theme-aware **custom cursor**, live **PKT clock**, **rotating role** text, **scroll-progress** bar, film-**grain** texture, **dark/light** toggle, a working **mailto** contact form, and full **reduced-motion** support.

## 🧱 Tech stack

- **Next.js 14** (App Router · Server Components · ISR · edge OG generation)
- **TypeScript** (strict)
- **Tailwind CSS** + CSS custom properties for theming
- **Framer Motion** + hand-rolled `requestAnimationFrame` physics (magnifier lens)
- **Groq** (OpenAI-compatible, gpt-oss-120b) for AI enrichment — fast, cached, with OpenRouter fallback
- **next/font** self-hosting: Bricolage Grotesque · Hanken Grotesk · JetBrains Mono
- **next-themes** for the light/dark switch

## 🗺️ How the live data flows

```
        GitHub REST API                 Groq (LLM)
              │                                │
   ┌──────────┴───────────┐                    │
   ▼                      ▼                     ▼
 profile              repos ──────────► enrichRepo()  (cached per repo)
   │                    │                       │
   ▼                    ▼                       ▼
 stats          currently-building        polished title/
(repos,               line               tagline/category
 deployments)          │                       │
   └──────────┬────────┴───────────┬───────────┘
              ▼                     ▼
        Home hero (ISR)       /work feed (ISR)
```

Every fetch degrades gracefully: no network, a rate limit, or a missing API key all fall back to sensible static values, so a build never depends on an external service succeeding.

## 📁 Project structure

```
src/
├── app/
│   ├── layout.tsx            # fonts, metadata, JSON-LD, providers
│   ├── page.tsx              # home (async server component — fetches live data)
│   ├── work/page.tsx         # top projects + live GitHub feed
│   ├── globals.css           # theme tokens, grain, cursor, utilities
│   ├── opengraph-image.tsx   # generated 1200×630 social card (edge)
│   ├── apple-icon.tsx · icon.svg · manifest.ts · robots.ts · sitemap.ts
│   └── not-found.tsx
├── components/
│   ├── layout/               # Navbar, Footer
│   ├── sections/             # Hero, About, WhatIDo, Work, ProjectRow,
│   │                         #   GithubFeed, Skills, Journey, Contact
│   ├── ui/                   # Cursor, Portrait, Magnifier, Magnetic,
│   │                         #   RotatingRoles, LiveClock, ScrollProgress,
│   │                         #   Preloader, Reveal, SectionHeading, ThemeToggle
│   └── providers/            # ThemeProvider
├── data/                     # site · projects · skills · experience
├── lib/
│   ├── github.ts             # live GitHub fetchers (ISR)
│   ├── ai.ts                 # Groq/OpenRouter enrichment (cached, graceful)
│   └── utils.ts
└── hooks/                    # useMediaQuery / usePrefersReducedMotion
```

## 🚀 Getting started

```bash
npm install
cp .env.example .env.local     # then fill in the values you want
npm run dev                    # → http://localhost:3000
```

Production:

```bash
npm run build && npm start
```

## ⚙️ Configuration (`.env.local`)

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | for deploy | Canonical URLs, sitemap, robots, OG tags |
| `NEXT_PUBLIC_PROFILE_IMAGE_URL` | recommended | Externally-hosted photo URL (keeps it out of the repo) |
| `GROQ_API_KEY` | recommended | Enables AI-polished project write-ups (primary provider) |
| `GROQ_MODEL` | optional | Defaults to `openai/gpt-oss-120b` |
| `OPENROUTER_API_KEY` / `OPENROUTER_MODEL` | optional | Fallback AI provider if no Groq key |
| `GITHUB_TOKEN` | optional | Raises GitHub API rate limit 60→5000/hr |

Everything works without the optional ones — they just unlock more.

## 🖼️ Keep your photo out of the repo (but still show it)

The photo is **gitignored** and loaded from `NEXT_PUBLIC_PROFILE_IMAGE_URL`:

1. Host it free — the easiest trick: open any GitHub issue, **drag the image into the comment box** (don't submit), and copy the `user-images.githubusercontent.com` URL it generates. Permanent, CDN-backed, and not in your repo. *(Cloudinary / ImgBB / Postimages / Vercel Blob also work — all pre-allowed in `next.config.mjs`.)*
2. Set `NEXT_PUBLIC_PROFILE_IMAGE_URL` to that URL (locally and on Vercel).
3. For local dev you can instead just drop `profile.jpg` in `public/images/` — it stays gitignored.

## ☁️ Deploy free on Vercel

1. Push to GitHub:
   ```bash
   git init && git add . && git commit -m "feat: launch portfolio"
   git branch -M main
   git remote add origin https://github.com/Rana-Haseeb/portfolio.git
   git push -u origin main
   ```
2. On **vercel.com** → sign in with GitHub → **Add New → Project** → import the repo → **Deploy**.
3. In **Settings → Environment Variables**, add `NEXT_PUBLIC_SITE_URL`, `GROQ_API_KEY` / `GROQ_MODEL`, and (optionally) `NEXT_PUBLIC_PROFILE_IMAGE_URL` / `GITHUB_TOKEN`. Redeploy.
4. Free `*.vercel.app` domain with HTTPS; every `git push` auto-deploys.

## 📈 Performance & SEO

- Images auto-optimized to **AVIF/WebP** (a 2.6 MB source → ~146 KB)
- **~152 kB** first-load JS, code-split routes, self-hosted fonts
- Per-page **metadata** + title templates, **JSON-LD** `Person`, auto **sitemap/robots/manifest**, generated **OG image**
- Security headers, semantic HTML, `aria` labels, `prefers-reduced-motion` + `prefers-color-scheme` aware

## 🙏 Credits

Built by **Rana Muhammad Haseeb Khan**. Interaction ideas studied and re-implemented from
[Aaabaad Al Aziz](https://red1-for-hek.vercel.app/) · [Aanand Madhav](https://aanandmadhav.com/) · [Aarav Sharma](https://aarav-sharma-liart.vercel.app/) · [Aayush Bharti](https://aayushbharti.in/),
found via [emmabostian/developer-portfolios](https://github.com/emmabostian/developer-portfolios).

## 📜 License

MIT

<div align="center">
<br/>
<sub>Designed & built with Next.js · Framer Motion · Tailwind — and a little help from AI.</sub>
</div>
