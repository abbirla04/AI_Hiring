"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

type Phase = "problem" | "screening" | "matching" | "success" | "outro";

const TIMINGS = {
  problem: 2_800,
  screening: 3_100,
  matching: 2_800,
  success: 2_650,
  outro: 800,
} as const;

function sleep(ms: number) {
  return new Promise<void>((r) => setTimeout(r, ms));
}

const STACK = [0, 1, 2, 3, 4] as const;

const ROT = [-11, -6, 0, 7, 12] as const;
const XS = [-38, -22, 0, 18, 34] as const;
const YS = [14, 8, 0, 10, 20] as const;

function MiniResumeCard({ i, phase }: { i: number; phase: Phase }) {
  const isMessy = phase === "problem" || phase === "screening";
  const isGone = phase === "matching" || phase === "success" || phase === "outro";

  return (
    <motion.div
      className="absolute left-1/2 top-1/2 w-[92px] -translate-x-1/2 -translate-y-1/2 rounded-lg border border-slate-200/90 bg-white p-2 shadow-[0_2px_8px_rgba(15,23,42,0.08)]"
      initial={false}
      animate={
        isMessy
          ? { x: XS[i], y: YS[i], rotate: ROT[i], scale: 1, opacity: 1 }
          : isGone
            ? { x: XS[i] * 0.2, y: YS[i] + 50, rotate: 0, scale: 0.5, opacity: 0 }
            : { x: XS[i], y: YS[i], rotate: ROT[i], scale: 1, opacity: 1 }
      }
      transition={{ type: "spring", stiffness: 140, damping: 20 }}
      style={{ zIndex: i }}
    >
      <div className="mb-1.5 h-1.5 w-10 rounded bg-slate-200" />
      <div className="h-1 w-14 rounded bg-slate-100" />
      <div className="mt-1.5 h-1 w-8 rounded bg-slate-100/80" />
    </motion.div>
  );
}

/**
 * Looped hiring narrative: overload → AI scan → top match → motivational tagline.
 */
export function HiringStoryAnimation() {
  const [cycle, setCycle] = useState(0);
  const [phase, setPhase] = useState<Phase>("problem");

  useEffect(() => {
    let alive = true;

    (async () => {
      while (alive) {
        setPhase("problem");
        await sleep(TIMINGS.problem);
        if (!alive) break;
        setPhase("screening");
        await sleep(TIMINGS.screening);
        if (!alive) break;
        setPhase("matching");
        await sleep(TIMINGS.matching);
        if (!alive) break;
        setPhase("success");
        await sleep(TIMINGS.success);
        if (!alive) break;
        setPhase("outro");
        await sleep(TIMINGS.outro);
        if (!alive) break;
        setCycle((c) => c + 1);
      }
    })();

    return () => {
      alive = false;
    };
  }, []);

  const showProblemCopy = phase === "problem" || phase === "screening";
  const stackOpacity =
    phase === "problem"
      ? 1
      : phase === "screening"
        ? 0.5
        : phase === "matching"
          ? 0.12
          : phase === "success"
            ? 0.06
            : 0;

  return (
    <motion.div
      key={cycle}
      className="pointer-events-none mb-6 w-full max-w-md select-none"
      aria-hidden
      initial={{ opacity: 0, y: 14 }}
      animate={{
        opacity: phase === "outro" ? 0 : 1,
        y: phase === "outro" ? -10 : 0,
      }}
      transition={{ duration: phase === "outro" ? 0.55 : 0.48, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="relative mx-auto min-h-[230px] w-full max-w-[360px] overflow-visible rounded-2xl border border-slate-200/70 bg-slate-50/70 px-4 py-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_12px_36px_-16px_rgba(15,23,42,0.1)] ring-1 ring-slate-900/[0.02]">
        <AnimatePresence mode="wait">
          {showProblemCopy ? (
            <motion.div
              key="head"
              className="relative z-20 mb-3 text-center"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6, transition: { duration: 0.3 } }}
              transition={{ duration: 0.4 }}
            >
              <p className="text-sm font-semibold tracking-tight text-slate-900">50+ Applications</p>
              <p className="mt-0.5 text-xs font-medium text-slate-500">Too many resumes</p>
            </motion.div>
          ) : null}
        </AnimatePresence>

        <motion.div
          className="relative mx-auto mt-1 h-[130px] w-[min(100%,280px)]"
          animate={{ opacity: stackOpacity }}
          transition={{ duration: 0.45 }}
        >
          {STACK.map((i) => (
            <MiniResumeCard key={`${cycle}-${i}`} i={i} phase={phase} />
          ))}

          {phase === "screening" ? (
            <motion.div
              className="pointer-events-none absolute inset-x-2 top-2 overflow-hidden rounded-md"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className="absolute left-0 right-0 h-[2px] rounded-full bg-gradient-to-r from-transparent via-blue-400 to-transparent shadow-[0_0_14px_rgba(59,130,246,0.5)]"
                initial={{ top: "6%" }}
                animate={{ top: ["6%", "90%"] }}
                transition={{ duration: 2.2, ease: "linear", repeat: 1 }}
              />
            </motion.div>
          ) : null}
        </motion.div>

        <AnimatePresence>
          {phase === "screening" ? (
            <motion.div
              key="ai"
              className="absolute inset-x-6 top-[54%] z-30 -translate-y-1/2"
              initial={{ opacity: 0, scale: 0.88, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: -8, transition: { duration: 0.35 } }}
              transition={{ type: "spring", stiffness: 280, damping: 22 }}
            >
              <div className="mx-auto max-w-[200px] rounded-xl border border-blue-200/90 bg-white px-4 py-3 text-center shadow-[0_0_0_1px_rgba(59,130,246,0.1),0_10px_32px_-10px_rgba(59,130,246,0.28)]">
                <div className="mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09Z"
                    />
                  </svg>
                </div>
                <p className="text-xs font-semibold text-blue-700">AI Screening</p>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        <AnimatePresence>
          {phase === "matching" ? (
            <motion.div
              key="winner"
              className="absolute inset-x-8 top-[52%] z-40 -translate-y-1/2"
              initial={{ opacity: 0, scale: 0.85, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: -12, transition: { duration: 0.4 } }}
              transition={{ type: "spring", stiffness: 240, damping: 20 }}
            >
              <div className="mx-auto max-w-[220px] rounded-xl border-2 border-blue-400/55 bg-white px-4 py-3.5 text-center shadow-[0_0_0_4px_rgba(59,130,246,0.1),0_14px_36px_-12px_rgba(15,23,42,0.16)]">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-blue-600">
                  Top Candidate Found
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-900">Match Score: 92%</p>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        <AnimatePresence>
          {phase === "success" || phase === "outro" ? (
            <motion.div
              key="done"
              className="absolute inset-0 z-50 flex flex-col items-center justify-center rounded-2xl bg-gradient-to-b from-white/97 via-white/94 to-slate-50/96 px-5 text-center backdrop-blur-[2px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45 }}
            >
              <motion.p
                className="text-xl font-semibold tracking-tight text-slate-900 md:text-2xl"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              >
                Hire Smarter
              </motion.p>
              <motion.p
                className="mt-2 text-sm font-medium text-slate-500"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.24, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              >
                Build Better Teams
              </motion.p>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
