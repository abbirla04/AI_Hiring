"use client";

import { motion } from "framer-motion";

type CardSpec = {
  id: string;
  title: string;
  subtitle?: string;
  positionClass: string;
  delay: number;
  textAlign?: "left" | "center";
};

const CARDS: CardSpec[] = [
  {
    id: "applications",
    title: "50+ Applications",
    subtitle: "High volume inbox",
    positionClass: "left-1/2 top-[15%] -translate-x-1/2",
    delay: 0.04,
    textAlign: "center",
  },
  {
    id: "match",
    title: "Candidate Match",
    subtitle: "Score: 92%",
    positionClass: "left-[20%] top-[30%]",
    delay: 0.1,
    textAlign: "left",
  },
  {
    id: "screen",
    title: "AI Resume Screening",
    subtitle: "Skills detected",
    positionClass: "right-[20%] top-[30%]",
    delay: 0.16,
    textAlign: "left",
  },
  {
    id: "interview",
    title: "Interview Scheduled",
    subtitle: "Tomorrow 10 AM",
    positionClass: "bottom-[20%] left-[30%]",
    delay: 0.22,
    textAlign: "left",
  },
];

const FLOAT_TRANSITION = {
  duration: 4,
  repeat: Infinity,
  ease: "easeInOut" as const,
};

function FloatingProductCard({ spec }: { spec: CardSpec }) {
  const align = spec.textAlign ?? "left";

  return (
    <motion.div
      className={`pointer-events-none absolute w-[min(38vw,160px)] sm:w-[168px] md:w-[176px] ${spec.positionClass}`}
      initial={{ opacity: 0, y: 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        delay: spec.delay,
        duration: 0.5,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      <motion.div
        className={`rounded-xl border border-slate-200/90 bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.05),0_8px_24px_-10px_rgba(15,23,42,0.1)] ring-1 ring-slate-900/[0.02] ${align === "center" ? "text-center" : "text-left"}`}
        animate={{ y: [0, -10, 0] }}
        transition={FLOAT_TRANSITION}
      >
        <div className={`mb-2 h-0.5 w-8 rounded-full bg-blue-500/80 ${align === "center" ? "mx-auto" : ""}`} />
        <p className="text-sm font-semibold tracking-tight text-slate-900">{spec.title}</p>
        {spec.subtitle ? (
          <p className="mt-1 text-xs font-medium text-slate-500">{spec.subtitle}</p>
        ) : null}
      </motion.div>
    </motion.div>
  );
}

/**
 * Four decorative cards orbiting the viewport center (md+).
 * Parent: `relative` full-width hero + `absolute inset-0 pointer-events-none hidden md:block`.
 */
export function FloatingCards() {
  return (
    <>
      {CARDS.map((spec) => (
        <FloatingProductCard key={spec.id} spec={spec} />
      ))}
    </>
  );
}
