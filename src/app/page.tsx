import Hero from "@/components/sections/Hero";
import Work from "@/components/sections/Work";
import Lab from "@/components/sections/Lab";
import About from "@/components/sections/About";
import Skills from "@/components/sections/Skills";
import Contact from "@/components/sections/Contact";
import { site } from "@/data/site";
import { projects } from "@/data/projects";
import { siteUrl } from "@/lib/url";

/** Structured data, so a search result states the facts rather than inferring them. */
function JsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: site.name,
    jobTitle: site.role,
    email: `mailto:${site.email}`,
    telephone: site.phone,
    url: siteUrl(),
    sameAs: [site.linkedin],
    address: { "@type": "PostalAddress", addressLocality: "Delhi", addressCountry: "IN" },
    worksFor: { "@type": "Organization", name: "Plateful Consulting" },
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: "Guru Gobind Singh Indraprastha University",
    },
    hasPart: projects
      .filter((p) => p.url)
      .map((p) => ({ "@type": "CreativeWork", name: p.name, url: p.url, description: p.tagline })),
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}

export default function Home() {
  return (
    <main>
      <JsonLd />
      <Hero />
      <Work />
      <Lab />
      <About />
      <Skills />
      <Contact />
    </main>
  );
}
