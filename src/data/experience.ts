/**
 * Career / learning timeline — rendered as a vertical editorial timeline.
 * Ordered newest-first.
 */

export type TimelineEntry = {
  period: string;
  role: string;
  org: string;
  description: string;
  active?: boolean;
};

export const timeline: TimelineEntry[] = [
  {
    period: "Now",
    role: "Software Engineer — Building in Public",
    org: "Freelance & Personal Projects",
    description:
      "Shipping real-world full-stack products end to end — real-time apps, AI tooling, and e-commerce — while going deep on system design and clean architecture.",
    active: true,
  },
  {
    period: "2026",
    role: "AI / ML Engineering",
    org: "Fellowship & Research Projects",
    description:
      "Built multi-model AI hubs, LLM-powered tools, and data pipelines with PySpark and GeoPandas. Explored NLP, retrieval systems, and agentic workflows.",
  },
  {
    period: "2025",
    role: "Full-Stack Developer",
    org: "MERN · Next.js",
    description:
      "Designed and built complete web applications — authentication, real-time messaging, e-commerce, and content platforms — from database schema to polished UI.",
  },
  {
    period: "2023 – 24",
    role: "Diving into Full-Stack & DSA",
    org: "Projects & Competitive Programming",
    description:
      "Started building end-to-end projects and sharpened problem-solving with data structures and algorithms in C++ — the low-level intuition behind the high-level work.",
  },
  {
    period: "2019 – 22",
    role: "Learning Web & C++",
    org: "Self-Taught Foundations",
    description:
      "Where it all began. Wrote my first lines of code, learned the fundamentals of the web — HTML, CSS, JavaScript — and built a strong base in C++ programming. Curiosity has been the compiler ever since.",
  },
];
