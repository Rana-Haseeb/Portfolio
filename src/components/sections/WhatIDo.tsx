"use client";

import { Reveal } from "@/components/ui/Reveal";

const services = [
  {
    no: "01",
    title: "Full-Stack Engineering",
    body: "End-to-end web apps with React, Next.js, Node, and Express — from database schema and REST APIs to polished, responsive interfaces.",
    tags: ["Next.js", "React", "Node", "MongoDB", "PostgreSQL", "Tailwind"],
  },
  {
    no: "02",
    title: "AI / ML Solutions",
    body: "LLM-powered tools, chatbots, and data pipelines. I build with Python, PyTorch, and modern AI APIs to make products smarter.",
    tags: ["Python", "PyTorch", "LLMs", "NLP", "PySpark", "Streamlit"],
  },
  {
    no: "03",
    title: "Real-Time Systems",
    body: "Live, low-latency experiences — messaging, presence, and collaborative boards — powered by WebSockets and event-driven design.",
    tags: ["Socket.io", "WebSockets", "Redis", "Express", "Supabase"],
  },
  {
    no: "04",
    title: "Problem Solving & DSA",
    body: "A competitive-programming mindset in C++ that keeps my solutions efficient, my data structures deliberate, and my code fast.",
    tags: ["C++", "DSA", "Algorithms", "Optimization"],
  },
];

export function WhatIDo() {
  return (
    <section className="mx-auto max-w-shell px-5 py-24 md:px-10 md:py-32">
      <div className="mb-12 flex flex-col gap-4 border-b border-line pb-6 md:mb-16 md:flex-row md:items-end md:justify-between">
        <div>
          <Reveal>
            <span className="section-index">02 / Capabilities</span>
          </Reveal>
          <Reveal delay={0.05}>
            <h2 className="mt-3 font-display text-4xl font-extrabold tracking-tightest text-ink sm:text-5xl md:text-6xl">
              What I do
            </h2>
          </Reveal>
        </div>
      </div>

      <div className="grid gap-px overflow-hidden border border-line bg-line md:grid-cols-2">
        {services.map((s, i) => (
          <Reveal key={s.no} delay={i * 0.05}>
            <article className="noise-card group flex h-full flex-col justify-between gap-8 p-8 transition-colors hover:bg-surface md:p-10">
              <div>
                <div className="flex items-center justify-between">
                  <span className="section-index">{s.no}</span>
                  <span className="h-2 w-2 rounded-full bg-line transition-colors group-hover:bg-oxide" />
                </div>
                <h3 className="mt-6 font-display text-2xl font-bold text-ink sm:text-3xl">
                  {s.title}
                </h3>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
                  {s.body}
                </p>
              </div>
              <ul className="flex flex-wrap gap-2">
                {s.tags.map((t) => (
                  <li
                    key={t}
                    className="border border-line px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest text-faint"
                  >
                    {t}
                  </li>
                ))}
              </ul>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
