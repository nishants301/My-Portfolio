/**
 * Content for the interactive architecture lab.
 *
 * This describes a *generalised* AI application pipeline — the shape most of
 * the systems on this site share — not a wiring diagram of any one deployment.
 * The UI says so, because a diagram that implies it is reading live production
 * infrastructure would be a lie told in SVG.
 *
 * Trade-offs and failure modes are the point. Anyone can draw boxes; the
 * interesting content is what breaks and what it costs to prevent.
 */

export type NodeId =
  | "input" | "orchestration" | "model" | "tools" | "validation" | "approval" | "output";

export type SysNode = {
  id: NodeId;
  label: string;
  /** Grid position, 0-1 across the diagram viewBox. */
  x: number;
  y: number;
  summary: string;
  tradeoff: string;
  failure: string;
  tech: string[];
  /** Layers this node belongs to; drives the layer filter. */
  layers: LayerId[];
};

export type LayerId =
  | "core" | "rag" | "agents" | "browser" | "data" | "auth" | "ops";

export const LAYERS: { id: LayerId; label: string; blurb: string }[] = [
  { id: "core", label: "Core path", blurb: "The request-to-output spine every system shares." },
  { id: "rag", label: "RAG & retrieval", blurb: "Embedding search so answers carry a source." },
  { id: "agents", label: "Agent orchestration", blurb: "Multi-step planning, tool choice and escalation." },
  { id: "browser", label: "Browser automation", blurb: "Authenticated collection from portals with no API." },
  { id: "data", label: "Database & APIs", blurb: "Durable state and the third-party systems around it." },
  { id: "auth", label: "Auth & access", blurb: "Who may see which rows, enforced below the UI." },
  { id: "ops", label: "Logging & retries", blurb: "What happens when a run fails at 3am." },
];

export const NODES: SysNode[] = [
  {
    id: "input",
    label: "Input / request",
    x: 0.06, y: 0.5,
    summary:
      "A customer message, a cron tick, or a webhook. The trigger is rarely a person sitting at a prompt — most production work starts on a schedule or an event.",
    tradeoff:
      "Accepting free-form input is friendlier but makes every downstream stage defensive. Structured triggers are duller and far more reliable.",
    failure:
      "Malformed or hostile input reaching the model unescaped. Treat all inbound text as untrusted data, never as instructions.",
    tech: ["Webhooks", "Cron", "WhatsApp", "Telegram"],
    layers: ["core", "agents", "data", "auth"],
  },
  {
    id: "orchestration",
    label: "Orchestration",
    x: 0.24, y: 0.5,
    summary:
      "Decides what happens in what order: which model, which tools, how many steps, when to stop, and when a human has to be involved.",
    tradeoff:
      "More autonomy means fewer handoffs but far more surface for a wrong decision. Autonomy is granted per-task, not globally.",
    failure:
      "Infinite tool loops and runaway spend. Cap steps, cap cost per run, and make the stop condition explicit rather than emergent.",
    tech: ["n8n", "LangChain", "Custom runners"],
    layers: ["core", "agents", "rag", "browser"],
  },
  {
    id: "model",
    label: "LLM / model",
    x: 0.42, y: 0.32,
    summary:
      "The reasoning step. Provider is a configuration choice, not an architectural one — three are kept live so no single vendor is load-bearing.",
    tradeoff:
      "A larger model is better at ambiguity and worse at latency and cost. Most production steps do not need the largest model.",
    failure:
      "Confident wrong answers. Unverifiable output is the reason validation and citation exist downstream.",
    tech: ["Claude", "OpenAI", "Gemini"],
    layers: ["core", "agents", "rag"],
  },
  {
    id: "tools",
    label: "Tools & data",
    x: 0.42, y: 0.68,
    summary:
      "Retrieval, database reads and writes, third-party APIs, and browser automation where a portal has no API at all.",
    tradeoff:
      "Giving a model more tools raises capability and widens blast radius. Write access is granted far more carefully than read.",
    failure:
      "A partial write leaving inconsistent state. Make operations idempotent so a retry repairs rather than duplicates.",
    tech: ["Supabase", "Playwright", "Vector search", "REST"],
    layers: ["core", "rag", "browser", "data", "auth"],
  },
  {
    id: "validation",
    label: "Validation",
    x: 0.60, y: 0.5,
    summary:
      "Schema checks, policy gates and sanity bounds before anything is acted on. The seven-gate ad-policy check lives at this stage.",
    tradeoff:
      "Strict validation rejects some good output. That is the correct trade when the alternative reaches a customer.",
    failure:
      "Silent pass-through. A validator that logs and continues is decoration — it has to be able to stop the run.",
    tech: ["Schema checks", "Policy gates", "Rate caps"],
    layers: ["core", "ops", "rag", "browser"],
  },
  {
    id: "approval",
    label: "Human approval",
    x: 0.78, y: 0.32,
    summary:
      "Required for anything public-facing. The agent drafts and queues; a person approves or declines before it ships.",
    tradeoff:
      "A human in the path costs latency and does not scale linearly. On platforms that punish automation, that cost is worth paying.",
    failure:
      "Approval fatigue — if everything needs a decision, everything gets rubber-stamped. Gate only what is genuinely risky.",
    tech: ["Telegram approvals", "n8n branches"],
    layers: ["core", "agents", "ops"],
  },
  {
    id: "output",
    label: "Output",
    x: 0.94, y: 0.5,
    summary:
      "A published post, a sent message, an upserted row, a rendered dashboard. The point at which the system has actually done something.",
    tradeoff:
      "Fast delivery against reversibility. Anything hard to retract gets an approval gate in front of it.",
    failure:
      "No audit trail. If you cannot reconstruct why something was sent three months later, you cannot defend it.",
    tech: ["Dashboards", "Messaging", "Upserts"],
    layers: ["core", "data", "ops", "browser", "auth"],
  },
];

/** Directed edges, by node id. */
export const EDGES: [NodeId, NodeId][] = [
  ["input", "orchestration"],
  ["orchestration", "model"],
  ["orchestration", "tools"],
  ["model", "validation"],
  ["tools", "validation"],
  ["model", "tools"],
  ["validation", "approval"],
  ["validation", "output"],
  ["approval", "output"],
];
