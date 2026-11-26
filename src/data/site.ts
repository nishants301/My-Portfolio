export const site = {
  name: "Nishant Shekhar",
  role: "AI Systems Engineer",
  roleLong: "AI Systems Engineer / Builder",
  location: "Delhi, India",
  email: "nshekhar301@gmail.com",
  phone: "+91 8586970615",
  linkedin: "https://www.linkedin.com/in/nishant301/",
  resume: "/Nishant_Shekhar_AI_Systems_Engineer.pdf",

  /** The one line that has to land. */
  statement: "I turn complex workflows into intelligent systems that actually ship.",

  support:
    "Production AI agents, intelligent automation, LLM applications, and full-stack products built from problem discovery to deployment.",

  cta: { primary: "Explore my work", secondary: "Let's build something" },

  /**
   * Hero status display. These are interface elements that describe the page,
   * not readings from live infrastructure — and the UI labels them that way
   * rather than implying telemetry that does not exist.
   */
  status: [
    { k: "System status", v: "Online" },
    { k: "Specialization", v: "AI Systems" },
    { k: "Mode", v: "Building" },
  ],

  /** Verified figures, carried over unchanged from the existing portfolio. */
  stats: [
    { value: "70+", label: "Outlets covered daily", detail: "Automated metric collection" },
    { value: "~5 hrs", label: "Manual work removed / day", detail: "Hiring, lead-gen, reporting" },
    { value: "4", label: "Production AI agents", detail: "Human approval on public output" },
    { value: "10+", label: "Automation workflows", detail: "Shipped and in daily use" },
  ],
} as const;

/**
 * Capability map. Grouped as the brief specifies, and ordered within each
 * group by how central the tool actually is to the work — the map says where
 * something is used, never how good anyone is at it.
 */
export type Tech = { name: string; role: string; projects: string[] };

export const skillGroups: { id: string; label: string; blurb: string; items: Tech[] }[] = [
  {
    id: "ai",
    label: "AI & LLM Engineering",
    blurb: "Model selection, prompt and context design, retrieval, and the evaluation loop around them.",
    items: [
      { name: "Claude API", role: "Primary model for agent reasoning and drafting.", projects: ["agent-fleet", "replyji"] },
      { name: "OpenAI", role: "Second model path; used where its tooling fits better.", projects: ["agent-fleet", "replyji"] },
      { name: "Gemini", role: "Third provider, kept live so no single vendor is load-bearing.", projects: ["agent-fleet"] },
      { name: "RAG", role: "Retrieval over internal knowledge so answers carry a source.", projects: ["agent-fleet"] },
      { name: "Vector search", role: "Pinecone and FAISS for embedding retrieval.", projects: ["agent-fleet"] },
      { name: "LangChain", role: "Orchestration scaffolding for multi-step chains.", projects: ["agent-fleet"] },
      { name: "Human-in-the-loop eval", role: "Approval gates and review before public output.", projects: ["agent-fleet"] },
    ],
  },
  {
    id: "automation",
    label: "Intelligent Automation",
    blurb: "Unattended jobs that run on a schedule and repair themselves when a run fails.",
    items: [
      { name: "n8n", role: "Workflow graph for agent orchestration and approvals.", projects: ["agent-fleet"] },
      { name: "Playwright", role: "Headless authenticated collection from partner portals.", projects: ["swiggy-analytics"] },
      { name: "GitHub Actions", role: "Cron scheduling with an auditable log per run.", projects: ["swiggy-analytics"] },
      { name: "WhatsApp / Baileys", role: "Persistent messaging sessions as their own service.", projects: ["replyji", "agent-fleet"] },
      { name: "Telegram", role: "Escalation channel for hot leads and approvals.", projects: ["agent-fleet"] },
      { name: "Webhooks & REST", role: "The glue between tools that do not know about each other.", projects: ["agent-fleet", "replyji"] },
    ],
  },
  {
    id: "fullstack",
    label: "Full-Stack Development",
    blurb: "The product around the system — what the client actually opens.",
    items: [
      { name: "Next.js", role: "App Router, static output, the default for every surface.", projects: ["propalate-os", "replyji", "swiggy-analytics"] },
      { name: "React", role: "Component layer across every front end here.", projects: ["propalate-os", "replyji"] },
      { name: "TypeScript", role: "Types across this codebase and the client platforms.", projects: ["propalate-os", "replyji"] },
      { name: "Node.js", role: "Service layer for the messaging microservice.", projects: ["replyji"] },
      { name: "Python", role: "Automation, vision work and data tooling.", projects: ["vision-systems", "talentscout"] },
      { name: "SQL / PostgreSQL", role: "Relational modelling behind the operations platform.", projects: ["propalate-os"] },
      { name: "Supabase", role: "Postgres, auth and row-level access.", projects: ["swiggy-analytics", "propalate-os"] },
      { name: "Firebase Auth", role: "Identity for the internal platform.", projects: ["propalate-os"] },
    ],
  },
  {
    id: "infra",
    label: "Infrastructure & Deployment",
    blurb: "Getting it live, keeping it live, and handing it over.",
    items: [
      { name: "Vercel", role: "Hosting and preview deploys for the front ends.", projects: ["plateful-technologies"] },
      { name: "Oracle Cloud", role: "Long-running services that cannot be serverless.", projects: ["replyji"] },
      { name: "Hostinger", role: "Client-facing hosted dashboards.", projects: ["swiggy-analytics"] },
      { name: "CI/CD", role: "Build, check and deploy on push.", projects: ["swiggy-analytics"] },
      { name: "AES-256-GCM", role: "Encrypted session storage for authenticated scraping.", projects: ["swiggy-analytics"] },
    ],
  },
  {
    id: "vision",
    label: "Computer Vision & Robotics",
    blurb: "Where the background is — perception, and machines that move.",
    items: [
      { name: "OpenCV", role: "Real-time image processing at webcam frame rate.", projects: ["vision-systems"] },
      { name: "MediaPipe", role: "Hand landmark tracking for gesture interaction.", projects: ["vision-systems"] },
      { name: "Three.js / WebGL", role: "Procedural geometry and shaders on the web.", projects: ["plateful-technologies"] },
      { name: "PLC / TIA Portal", role: "Siemens-certified: CNC operations and PLC programming.", projects: [] },
    ],
  },
];

export const experience = [
  {
    role: "AI Systems Engineer — Sole Engineer",
    org: "Plateful Consulting",
    period: "Feb 2026 — Present",
    context:
      "Restaurant-growth consultancy serving 150+ clients across India. Sister company Plateful Technologies builds AI products.",
    points: [
      "Own the entire engineering function — work directly with founders, sales, HR and operations to find bottlenecks, then scope, architect, build, deploy and iterate on production systems solo. No PM, no spec.",
      "Shipped 10+ production automation workflows and 4 production AI agents on Claude, OpenAI and Gemini APIs — removing roughly five hours of manual work per day across hiring, lead generation, reporting and social publishing.",
      "Built client-facing analytics infrastructure auto-collecting Swiggy partner metrics daily across ~30 client accounts and 70+ outlets, rendered as live self-updating dashboards. Manual reporting eliminated.",
      "Trained founders and non-technical staff to run the dashboards, agents and workflows independently — adoption measured by daily use, not by delivery.",
    ],
  },
] as const;

export const education = [
  {
    title: "Guru Gobind Singh Indraprastha University",
    detail: "University School of Automation and Robotics — New Delhi",
  },
  {
    title: "Siemens Certified Trainee",
    detail: "CNC Operations & PLC Programming (TIA Portal) — Punjab Engineering College",
  },
] as const;

/** Milestones for the about timeline. */
export const milestones = [
  { k: "Foundation", t: "Automation & Robotics", d: "Degree at USAR, GGSIPU. Control systems, perception, and machines that have to work in the physical world." },
  { k: "Certification", t: "Siemens — CNC & PLC", d: "TIA Portal programming at Punjab Engineering College. Where the instinct for limits and interlocks comes from." },
  { k: "Perception", t: "Vision & gesture systems", d: "Real-time hand tracking and image recognition in Python and OpenCV, at webcam frame rate." },
  { k: "Production", t: "Sole engineer, Plateful", d: "Whole engineering function for a 150+ client consultancy: discovery, architecture, deployment, handover." },
  { k: "Scale", t: "Agents in production", d: "Four agents and 10+ workflows running against real customers, every public output human-approved." },
] as const;
