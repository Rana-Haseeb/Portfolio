/**
 * Skills grouped by domain. The Skills section renders these under a
 * magnifier lens (borrowed & rebuilt from aayushbharti.in), so keep the
 * labels short and scannable.
 */

export type SkillGroup = {
  title: string;
  items: string[];
};

export const skillGroups: SkillGroup[] = [
  {
    title: "Languages",
    items: ["C++", "JavaScript", "TypeScript", "Python", "Java", "PHP", "SQL"],
  },
  {
    title: "Frontend",
    items: [
      "React",
      "Next.js",
      "Tailwind CSS",
      "Framer Motion",
      "HTML5",
      "CSS3",
      "Redux",
    ],
  },
  {
    title: "Backend",
    items: [
      "Node.js",
      "Express",
      "Socket.io",
      "REST APIs",
      "Auth.js",
      "FastAPI",
      "Flask",
    ],
  },
  {
    title: "Data & AI",
    items: [
      "PyTorch",
      "Scikit-learn",
      "Pandas",
      "PySpark",
      "LLMs",
      "NLP",
      "GeoPandas",
    ],
  },
  {
    title: "Databases",
    items: ["MongoDB", "PostgreSQL", "MySQL", "Supabase", "Redis", "Firebase"],
  },
  {
    title: "Tools & DevOps",
    items: ["Git", "GitHub", "Docker", "Vercel", "Streamlit", "Postman", "Linux"],
  },
];

// Flat marquee list for the tech-stack ribbon.
export const techMarquee = [
  "C++",
  "Python",
  "TypeScript",
  "React",
  "Next.js",
  "Node.js",
  "Express",
  "Socket.io",
  "MongoDB",
  "PostgreSQL",
  "Tailwind",
  "Docker",
  "PyTorch",
  "Supabase",
  "Vercel",
  "Git",
  "DSA",
  "PySpark",
];
