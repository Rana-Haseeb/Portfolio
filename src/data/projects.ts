/**
 * Featured work — sourced directly from github.com/Rana-Haseeb.
 * `featured: true` items appear on the home page; the /work page lists everything.
 */

export type Project = {
  id: string;
  index: string;
  title: string;
  tagline: string;
  description: string;
  category: string;
  year: string;
  stack: string[];
  repo: string;
  live?: string;
  featured: boolean;
  accent?: boolean;
};

export const projects: Project[] = [
  {
    id: "taskflow",
    index: "01",
    title: "TaskFlow",
    tagline: "AI-powered real-time task management",
    description:
      "A collaborative task platform with a live Kanban board, AI task suggestions, and real-time sync. Teams plan, assign, and ship without leaving the flow.",
    category: "AI / Full-Stack",
    year: "2026",
    stack: ["Next.js", "TypeScript", "MongoDB", "AI", "Tailwind"],
    repo: "https://github.com/Rana-Haseeb/Ai-Task-Management-System",
    live: "https://ai-task-management-system-khaki.vercel.app",
    featured: true,
    accent: true,
  },
  {
    id: "plume",
    index: "02",
    title: "Plume",
    tagline: "Real-time messaging platform",
    description:
      "A full-duplex chat application built on WebSockets — instant delivery, presence, and typing indicators, backed by a scalable Express + MongoDB core.",
    category: "Real-Time / Full-Stack",
    year: "2026",
    stack: ["Next.js", "Express", "Socket.io", "MongoDB"],
    repo: "https://github.com/Rana-Haseeb/plume-realtime-messaging",
    live: "https://plume-realtime-messaging.vercel.app",
    featured: true,
  },
  {
    id: "commerce",
    index: "03",
    title: "Nexus Commerce",
    tagline: "Full-stack e-commerce store",
    description:
      "An end-to-end storefront with authentication, cart, product management, and checkout — engineered with the App Router and Auth.js on a MongoDB backend.",
    category: "E-Commerce / Full-Stack",
    year: "2026",
    stack: ["Next.js", "MongoDB", "Auth.js", "TypeScript"],
    repo: "https://github.com/Rana-Haseeb/nextjs-ecommerce-platform",
    live: "https://nextjs-ecommerce-platform-ten.vercel.app/",
    featured: true,
  },
  {
    id: "inkwell",
    index: "04",
    title: "Inkwell",
    tagline: "Full-stack blogging platform",
    description:
      "A publishing platform with a rich-text editor, draft management, and reader analytics — designed for writers who want a clean, fast place to think out loud.",
    category: "Content / Full-Stack",
    year: "2026",
    stack: ["Next.js", "TypeScript", "MongoDB", "Analytics"],
    repo: "https://github.com/Rana-Haseeb/inkwell-blog-app",
    live: "https://inkwell-blog-app.vercel.app/",
    featured: true,
  },
  {
    id: "ai-fellowship",
    index: "05",
    title: "AI Agent Hub",
    tagline: "Chat with many models, one interface",
    description:
      "A unified Streamlit workspace that routes conversations across multiple LLMs, letting you compare responses and orchestrate AI agents from a single place.",
    category: "AI / LLM",
    year: "2026",
    stack: ["Python", "Streamlit", "LLMs", "OpenRouter"],
    repo: "https://github.com/Rana-Haseeb/AI-Agent-Fellowship-2026",
    live: "https://ai-agent-fellowship-2026-b2wyhwrjxwapbkn67wd8ag.streamlit.app",
    featured: true,
  },
  {
    id: "linkshortener",
    index: "06",
    title: "Shortly",
    tagline: "AI link shortener with summaries",
    description:
      "Paste any URL and get a tiny link plus an AI-generated summary of the destination — so people know what they are clicking before they click it.",
    category: "AI / Tooling",
    year: "2026",
    stack: ["JavaScript", "AI", "Node.js"],
    repo: "https://github.com/Rana-Haseeb/link-shortener",
    live: "https://link-shortener-coral-zeta.vercel.app/",
    featured: false,
  },
  {
    id: "nyc-congestion",
    index: "07",
    title: "NYC Congestion Audit",
    tagline: "End-to-end data pipeline",
    description:
      "A geospatial data pipeline that ingests and analyses NYC congestion data with PySpark and GeoPandas, surfacing the story through an interactive dashboard.",
    category: "Data Engineering",
    year: "2026",
    stack: ["Python", "PySpark", "GeoPandas", "Streamlit"],
    repo: "https://github.com/Rana-Haseeb/NYC-Congestion-Audit",
    live: "https://nyc-congestion-audit-gfbue5baenwayaxdcftzb6.streamlit.app",
    featured: false,
  },
  {
    id: "evil-gpt",
    index: "08",
    title: "Evil-GPT",
    tagline: "Multi-model AI chatbot",
    description:
      "A Next.js chatbot backed by Supabase that routes prompts to a range of OpenRouter LLMs — persistent history, streaming responses, and model switching.",
    category: "AI / LLM",
    year: "2026",
    stack: ["Next.js", "Supabase", "OpenRouter", "TypeScript"],
    repo: "https://github.com/Rana-Haseeb/evil-gpt",
    featured: false,
  },
  {
    id: "cine-vault",
    index: "09",
    title: "Cine Vault",
    tagline: "Movie discovery web app",
    description:
      "A film discovery experience powered by the TMDB and OMDb APIs — search, browse, and build a watchlist with a snappy, responsive interface.",
    category: "Web App",
    year: "2025",
    stack: ["React", "TMDB API", "OMDb API"],
    repo: "https://github.com/Rana-Haseeb/cine-vault",
    featured: false,
  },
];

/** The most important projects — shown on the home page. */
export const featuredProjects = projects.filter((p) => p.featured);

/** Top best projects — shown on the /work "All projects" page (max 9). */
export const topProjects = projects.slice(0, 9);
