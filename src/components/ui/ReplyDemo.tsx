"use client";

import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/motion";

/**
 * ReplyJi — a scripted conversation.
 *
 * Pick a customer message; the demo shows what the product conditions a reply
 * on (the language the customer wrote in, and a configured tone) and then the
 * reply itself. Everything here is a fixed sample written for this page: it is
 * not the live product, and it is not anybody's customer data. The interface
 * says so, permanently, not in a tooltip.
 */
const SAMPLES = [
  {
    id: "hinglish",
    chip: "Hinglish",
    from: "Bhai, kal ka order kab tak aayega?",
    language: "Hinglish",
    tone: "Friendly",
    reply: "Namaste! Kal ka order dispatch ho chuka hai — aaj shaam tak pahunch jayega. Tracking link bhej doon?",
  },
  {
    id: "english",
    chip: "English",
    from: "Hi, do you deliver on Sundays?",
    language: "English",
    tone: "Professional",
    reply: "Hello! Yes, we deliver on Sundays between 11 am and 9 pm. Would you like to place an order for this Sunday?",
  },
  {
    id: "hindi",
    chip: "Hindi",
    from: "क्या आज शाम की बुकिंग मिल सकती है?",
    language: "Hindi",
    tone: "Warm",
    reply: "जी बिल्कुल! आज शाम 7 बजे के बाद टेबल उपलब्ध है। कितने लोगों के लिए बुक कर दूँ?",
  },
] as const;

type Phase = "idle" | "reading" | "writing" | "done";

export default function ReplyDemo() {
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("done");
  const [typed, setTyped] = useState<number>(SAMPLES[0].reply.length);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const sample = SAMPLES[index];

  const clear = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  useEffect(() => clear, []);

  const play = (i: number) => {
    clear();
    setIndex(i);
    const reply = SAMPLES[i].reply;
    if (prefersReducedMotion()) {
      setTyped(reply.length);
      setPhase("done");
      return;
    }
    setTyped(0);
    setPhase("reading");
    timers.current.push(setTimeout(() => setPhase("writing"), 900));
    const step = Math.max(14, Math.round(1100 / reply.length));
    for (let n = 1; n <= reply.length; n++) {
      timers.current.push(setTimeout(() => setTyped(n), 900 + n * step));
    }
    timers.current.push(setTimeout(() => setPhase("done"), 900 + reply.length * step + 80));
  };

  return (
    <div className="absolute inset-0 flex flex-col p-4 sm:p-6">
      <p className="mono-label">Demonstration · scripted sample, not customer data</p>

      <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Choose a sample customer message">
        {SAMPLES.map((s, i) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={i === index}
            onClick={() => play(i)}
            className={`rounded-full border px-3 py-1.5 font-mono text-[0.625rem] uppercase tracking-[0.14em] transition-colors duration-300 ${
              i === index ? "border-ink bg-ink text-ground" : "border-rule-strong text-ink-dim hover:border-ink hover:text-ink"
            }`}
          >
            {s.chip}
          </button>
        ))}
      </div>

      <div className="mt-auto flex flex-col gap-2.5" aria-live="polite">
        <div className="max-w-[80%] self-start rounded-[14px] rounded-bl-[4px] border border-rule-strong bg-panel px-4 py-2.5">
          <p className="text-[0.8125rem] leading-snug text-ink">{sample.from}</p>
          <p className="mt-1 font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-ink-faint">Customer</p>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 self-end">
          <span className={`mono-label ${phase === "reading" ? "pip" : ""}`}>
            {phase === "reading" ? "Reading the message" : `Language · ${sample.language}`}
          </span>
          {phase !== "reading" && <span className="mono-label">Tone · {sample.tone}</span>}
        </div>

        <div className="min-h-[4.5rem] max-w-[86%] self-end rounded-[14px] rounded-br-[4px] border border-ink/40 bg-signal-wash px-4 py-2.5">
          <p className="text-[0.8125rem] leading-snug text-ink">
            {sample.reply.slice(0, typed)}
            {phase === "writing" && <span aria-hidden className="pip ml-0.5 inline-block h-3 w-px translate-y-0.5 bg-ink" />}
          </p>
          <p className="mt-1 font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-ink-faint">
            {phase === "done" ? "Auto-reply" : "Drafting"}
          </p>
        </div>
      </div>
    </div>
  );
}
