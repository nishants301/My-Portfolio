import dynamic from "next/dynamic";
import Stage from "@/components/portrait/Stage";
import Hero from "@/components/sections/Hero";
import Presence from "@/components/sections/Presence";
import Signal from "@/components/sections/Signal";
import About from "@/components/sections/About";
import { site } from "@/data/site";
import { projects } from "@/data/projects";
import { siteUrl } from "@/lib/url";

// The interactive sections are still server-rendered, but each hydrates from its own chunk.
// One long hydration task becomes several short ones, which is what a slow phone needs.
const Anatomy = dynamic(() => import("@/components/sections/Anatomy"));
const Work = dynamic(() => import("@/components/sections/Work"));
const Lab = dynamic(() => import("@/components/sections/Lab"));
const Contact = dynamic(() => import("@/components/sections/Contact"));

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

/**
 * One page, eight scenes. The stage is a fixed canvas behind everything; each
 * section below either lets it show through or sits on an opaque ground.
 */
export default function Home() {
  return (
    <>
      <Stage />
      <main className="relative z-[1]">
        <JsonLd />
        <Hero />
        <Presence />
        <Anatomy />
        <Signal />
        <Work />
        <Lab />
        <About />
        <Contact />
      </main>
    </>
  );
}
