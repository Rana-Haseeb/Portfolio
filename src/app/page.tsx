import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { WhatIDo } from "@/components/sections/WhatIDo";
import { Work } from "@/components/sections/Work";
import { Skills } from "@/components/sections/Skills";
import { Journey } from "@/components/sections/Journey";
import { Contact } from "@/components/sections/Contact";
import {
  getGithubProfile,
  getGithubRepos,
  getLiveDeploymentCount,
} from "@/lib/github";
import { getFeaturedProjects } from "@/lib/showcase";

export default async function HomePage() {
  // Live GitHub data (ISR, refreshed hourly). Falls back gracefully if the API
  // is unreachable, so the page always renders.
  const [profile, repos, deployments, featured] = await Promise.all([
    getGithubProfile(),
    getGithubRepos(),
    getLiveDeploymentCount(),
    getFeaturedProjects(),
  ]);

  const stats = [
    {
      value: profile ? String(profile.public_repos) : "27+",
      label: "Public repositories",
    },
    { value: "15+", label: "Products shipped" },
    {
      // Counted live from repos that have a Website URL on GitHub.
      value: deployments != null ? String(deployments) : "6+",
      label: "Live deployments",
    },
    { value: "∞", label: "Cups of Coffee" },
  ];

  // The most recently updated repo powers the "currently building" line.
  const latest = repos[0]
    ? { name: repos[0].name, url: repos[0].homepage || repos[0].html_url }
    : null;

  return (
    <>
      <Navbar />
      <main id="main">
        <Hero stats={stats} latest={latest} />
        <About />
        <WhatIDo />
        <Work projects={featured} />
        <Skills />
        <Journey />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
