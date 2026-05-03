"use client";

import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { initParticlesEngine } from "@tsparticles/react";
import { loadSlim } from "@tsparticles/slim";
import type { ISourceOptions } from "@tsparticles/engine";
import type { LucideIcon } from "lucide-react";
import { PLATFORM_TAGLINE } from "@/lib/brand";
import {
  BadgeCheck,
  Brain,
  CheckCircle2,
  ChevronRight,
  FileText,
  Sparkles,
  UserSearch,
  Video,
  Zap,
} from "lucide-react";

const Particles = dynamic(() => import("@tsparticles/react").then((m) => m.default), {
  ssr: false,
  loading: () => null,
});

/** Candidate journey: job creation → AI-driven stages → hire */
const WORKFLOW_STEPS: readonly {
  label: string;
  Icon: LucideIcon;
}[] = [
  { label: "Job Description", Icon: FileText },
  { label: "Smart Matching", Icon: UserSearch },
  { label: "AI Analysis", Icon: Brain },
  { label: "AI Interview", Icon: Video },
  { label: "Get Hired", Icon: BadgeCheck },
];

const FLOATERS = [
  { Icon: FileText, className: "left-[12%] top-[22%]", delay: 0, dur: 14 },
  { Icon: UserSearch, className: "right-[14%] top-[30%]", delay: 0.4, dur: 17 },
  { Icon: Video, className: "right-[20%] bottom-[24%]", delay: 0.2, dur: 16 },
  { Icon: Sparkles, className: "left-[42%] top-[14%]", delay: 1.1, dur: 18 },
  { Icon: Zap, className: "right-[38%] bottom-[12%]", delay: 0.6, dur: 13 },
] as const;

const springSnappy = { type: "spring" as const, stiffness: 380, damping: 28, mass: 0.85 };
const springSoft = { type: "spring" as const, stiffness: 220, damping: 26, mass: 0.9 };
const widthEase = [0.22, 1, 0.36, 1] as const;

function WorkflowConnector({ index, step }: { index: number; step: number }) {
  const passed = step > index;
  const flowing = step === index;

  return (
    <div className="relative mx-1.5 flex min-w-[1.25rem] flex-1 max-w-[3.5rem] shrink self-center py-6">
      <div className="relative h-[3px] w-full overflow-hidden rounded-full bg-[rgba(220,235,255,0.45)] ring-1 ring-inset ring-[rgba(250,218,221,0.35)]">
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-[#FADADD] via-[#C8D9FF] to-[#E4D8FF]"
          initial={false}
          animate={{
            width: passed ? "100%" : flowing ? "72%" : "0%",
          }}
          transition={{
            width: { type: "tween", duration: 0.55, ease: widthEase },
          }}
        />
        <AnimatePresence>
          {flowing ? (
            <motion.div
              key="shimmer"
              className="pointer-events-none absolute inset-y-0 w-[38%] rounded-full bg-gradient-to-r from-transparent via-white/90 to-transparent"
              initial={{ left: "-40%", opacity: 0 }}
              animate={{ left: "105%", opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.25, repeat: Infinity, ease: "linear" }}
            />
          ) : null}
        </AnimatePresence>
      </div>

      {/* Center chevron on flex parent — inner motion.div owns transform so no clash with translate-x-1/2 */}
      <div
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
        aria-hidden
      >
        <motion.div
          initial={false}
          animate={{
            x: flowing ? [0, 5, 0] : 0,
            opacity: passed ? 0.92 : flowing ? 0.88 : 0.38,
            scale: flowing ? [1, 1.06, 1] : passed ? 1 : 0.96,
          }}
          transition={{
            x: { duration: 1.45, repeat: flowing ? Infinity : 0, ease: [0.45, 0, 0.55, 1] },
            opacity: { type: "tween", duration: 0.45, ease: widthEase },
            scale: { duration: 1.45, repeat: flowing ? Infinity : 0, ease: [0.45, 0, 0.55, 1] },
          }}
        >
          <ChevronRight
            className="h-4 w-4 text-[#8BA3D4] drop-shadow-[0_1px_2px_rgba(255,255,255,0.85)]"
            strokeWidth={2.25}
            aria-hidden
          />
        </motion.div>
      </div>
    </div>
  );
}

function WorkflowStepCard({
  label,
  Icon,
  index,
  step,
  total,
}: {
  label: string;
  Icon: LucideIcon;
  index: number;
  step: number;
  total: number;
}) {
  const isActive = index === step;
  const isComplete = index < step;

  return (
    <motion.div
      layout
      className="relative flex min-w-0 flex-1 flex-col items-center"
      transition={springSnappy}
    >
      <motion.div
        layout
        className="relative flex w-full flex-col items-center gap-2 overflow-visible rounded-2xl border px-2 pb-3 pt-3 sm:px-3 sm:pb-3.5 sm:pt-3.5"
        initial={false}
        animate={{
          borderColor: isActive
            ? "rgba(168, 190, 232, 0.55)"
            : isComplete
              ? "rgba(200, 212, 245, 0.5)"
              : "rgba(46,46,46,0.06)",
          backgroundColor: isActive
            ? "rgba(220, 235, 255, 0.72)"
            : isComplete
              ? "rgba(255,255,255,0.92)"
              : "rgba(255,255,255,0.55)",
          boxShadow: isActive
            ? "0 0 0 1px rgba(255,255,255,0.75) inset, 0 10px 32px -14px rgba(220,235,255,0.65), 0 0 0 5px rgba(239,230,255,0.35)"
            : isComplete
              ? "0 4px 20px -12px rgba(220,235,255,0.4)"
              : "0 2px 12px -8px rgba(46,46,46,0.06)",
        }}
        transition={springSnappy}
        whileHover={{ y: -1 }}
      >
        <AnimatePresence>
          {isComplete ? (
            <motion.span
              key="done"
              className="absolute right-1.5 top-1.5 z-10 flex h-[1.125rem] w-[1.125rem] items-center justify-center rounded-full bg-white text-[#5B8DEF] shadow-[0_1px_4px_rgba(91,141,239,0.22)] ring-1 ring-[#DCEBFF]"
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.6, opacity: 0 }}
              transition={{ type: "spring", stiffness: 480, damping: 24 }}
              aria-hidden
            >
              <CheckCircle2 className="h-2.5 w-2.5" strokeWidth={2.5} />
            </motion.span>
          ) : null}
        </AnimatePresence>

        <div className="relative flex h-10 w-10 items-center justify-center sm:h-11 sm:w-11">
          <motion.div
            className="flex items-center justify-center"
            animate={
              isActive
                ? {
                    y: [0, -3.5, 0],
                    scale: [1, 1.06, 1],
                  }
                : { y: 0, scale: 1 }
            }
            transition={
              isActive
                ? { duration: 2.4, repeat: Infinity, ease: [0.45, 0, 0.55, 1] }
                : { type: "spring", stiffness: 320, damping: 28 }
            }
          >
            <motion.div
              initial={false}
              animate={{
                color: isActive
                  ? "rgba(61, 90, 128, 0.92)"
                  : isComplete
                    ? "rgba(46,46,46,0.72)"
                    : "rgba(46,46,46,0.42)",
              }}
              transition={{ type: "tween", duration: 0.45, ease: widthEase }}
            >
              <Icon
                className="h-[1.35rem] w-[1.35rem] sm:h-5 sm:w-5"
                strokeWidth={isActive ? 2 : 1.5}
              />
            </motion.div>
          </motion.div>

          {isActive ? (
            <motion.span
              className="pointer-events-none absolute inset-0 rounded-xl ring-2 ring-[#C8D4F5]/70 ring-offset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0.35, 0.7, 0.35] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
            />
          ) : null}
        </div>

        <motion.span
          className="max-w-[4.5rem] text-center text-[9px] font-medium leading-tight tracking-tight sm:max-w-[6rem] sm:text-[10px] md:text-xs lg:max-w-[7rem]"
          animate={{
            color: isActive ? "rgba(46,46,46,0.88)" : isComplete ? "rgba(46,46,46,0.78)" : "rgba(46,46,46,0.45)",
          }}
          transition={{ duration: 0.45, ease: widthEase }}
        >
          {label}
        </motion.span>

        <span className="sr-only">
          Step {index + 1} of {total}
          {isActive ? ", current" : isComplete ? ", completed" : ""}
        </span>
      </motion.div>

      <motion.div
        className="mt-2 h-1 w-1 rounded-full bg-[#B8C8EC]"
        animate={{
          scale: isActive ? [1, 1.5, 1] : 1,
          opacity: isActive ? [0.45, 0.95, 0.45] : 0.28,
        }}
        transition={{ duration: 2.4, repeat: isActive ? Infinity : 0, ease: "easeInOut" }}
        aria-hidden
      />
    </motion.div>
  );
}

type Spark = { id: number; x: number; y: number };

export function LoginStoryPanel() {
  const panelRef = useRef<HTMLDivElement>(null);
  const [engineReady, setEngineReady] = useState(false);
  const [step, setStep] = useState(0);
  const [sparks, setSparks] = useState<Spark[]>([]);
  const sparkId = useRef(0);

  useEffect(() => {
    void initParticlesEngine(async (engine) => {
      await loadSlim(engine);
    }).then(() => setEngineReady(true));
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => {
      setStep((s) => (s + 1) % WORKFLOW_STEPS.length);
    }, 3200);
    return () => clearInterval(id);
  }, []);

  const onPanelMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const el = panelRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const id = ++sparkId.current;
    setSparks((s) => [{ id, x, y }, ...s].slice(0, 18));
  }, []);

  const particleOptions = useMemo<ISourceOptions>(
    () => ({
      fullScreen: { enable: false },
      background: { color: { value: "transparent" } },
      fpsLimit: 60,
      particles: {
        number: { value: 48 },
        color: { value: ["#DCEBFF", "#FADADD", "#EFE6FF", "#E8F0FF"] },
        opacity: { value: { min: 0.12, max: 0.38 } },
        size: { value: { min: 1, max: 2.5 } },
        move: {
          enable: true,
          speed: 0.25,
          direction: "none",
          random: true,
          straight: false,
          outModes: { default: "bounce" },
        },
        links: {
          enable: true,
          distance: 110,
          color: "#DCEBFF",
          opacity: 0.12,
          width: 0.6,
        },
      },
      interactivity: {
        events: {
          onHover: { enable: true, mode: "grab" },
          resize: { enable: true },
        },
        modes: {
          grab: {
            distance: 120,
            links: { opacity: 0.25, blink: true },
          },
        },
      },
      detectRetina: true,
    }),
    [],
  );

  const onParticlesLoaded = useCallback(async () => Promise.resolve(), []);

  return (
    <div
      ref={panelRef}
      className="relative hidden min-h-screen w-full flex-1 flex-col overflow-hidden bg-[#FFF7F3] lg:flex"
      onMouseMove={onPanelMove}
    >
      <motion.div
        className="pointer-events-none absolute -left-1/4 top-0 h-[70%] w-[90%] rounded-full opacity-60 blur-3xl"
        style={{ background: "radial-gradient(circle, #FADADD 0%, transparent 65%)" }}
        animate={{ x: [0, 24, 0], y: [0, 12, 0], scale: [1, 1.04, 1] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        aria-hidden
      />
      <motion.div
        className="pointer-events-none absolute -right-1/4 bottom-0 h-[65%] w-[85%] rounded-full opacity-50 blur-3xl"
        style={{ background: "radial-gradient(circle, #DCEBFF 0%, transparent 68%)" }}
        animate={{ x: [0, -20, 0], y: [0, -16, 0], scale: [1, 1.06, 1] }}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
        aria-hidden
      />
      <motion.div
        className="pointer-events-none absolute left-1/3 top-1/2 h-[45%] w-[50%] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-35 blur-3xl"
        style={{ background: "radial-gradient(circle, #EFE6FF 0%, transparent 70%)" }}
        animate={{ opacity: [0.28, 0.42, 0.28], scale: [1, 1.08, 1] }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
        aria-hidden
      />

      {engineReady ? (
        <Particles
          id="login-story-particles"
          className="absolute inset-0 z-[1] h-full w-full"
          options={particleOptions}
          particlesLoaded={onParticlesLoaded}
        />
      ) : null}

      {FLOATERS.map(({ Icon, className, delay, dur }, i) => (
        <motion.div
          key={i}
          className={`pointer-events-none absolute z-[2] flex h-11 w-11 items-center justify-center rounded-2xl border border-white/70 bg-white/55 text-[#2E2E2E] shadow-[0_4px_24px_-4px_rgba(250,218,221,0.45),0_0_0_1px_rgba(255,255,255,0.8)] backdrop-blur-sm ${className}`}
          initial={{ opacity: 0, y: 12 }}
          animate={{
            opacity: 1,
            y: [0, -10, 0],
          }}
          transition={{
            opacity: { delay: 0.15 + delay * 0.3, duration: 0.6 },
            y: { duration: dur, repeat: Infinity, ease: "easeInOut", delay },
          }}
          aria-hidden
        >
          <motion.div
            animate={{
              filter: [
                "drop-shadow(0 0 0px transparent)",
                "drop-shadow(0 0 8px rgba(220,235,255,0.9))",
                "drop-shadow(0 0 0px transparent)",
              ],
            }}
            transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut", delay: i * 0.2 }}
          >
            <Icon className="h-5 w-5" strokeWidth={1.5} />
          </motion.div>
        </motion.div>
      ))}

      <div className="pointer-events-none absolute inset-0 z-[3]">
        <AnimatePresence>
          {sparks.map((s) => (
            <motion.span
              key={s.id}
              className="absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#DCEBFF]"
              style={{ left: s.x, top: s.y, boxShadow: "0 0 12px 2px rgba(220,235,255,0.55)" }}
              initial={{ opacity: 0.85, scale: 1 }}
              animate={{ opacity: 0, scale: 0.2 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.85, ease: "easeOut" }}
            />
          ))}
        </AnimatePresence>
      </div>

      <div className="relative z-30 flex min-h-0 flex-1 flex-col justify-center px-10 py-16 lg:px-14">
        <motion.p
          className="text-balance text-3xl font-semibold tracking-tight text-[#2E2E2E] lg:text-4xl"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          AI recruitment pipeline
        </motion.p>
        <motion.p
          className="mt-4 max-w-xl text-pretty text-base leading-relaxed text-[#2E2E2E]/72 lg:text-[1.05rem]"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
        >
          {PLATFORM_TAGLINE}
        </motion.p>

        <LayoutGroup id="login-workflow">
          <motion.div
            className="mt-10 w-full max-w-5xl"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="mb-4 text-xs font-medium uppercase tracking-wide text-[#2E2E2E]/45">
              Candidate journey
            </p>
            <div className="-mx-1 flex w-full min-w-0 items-center overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:mx-0 lg:overflow-visible lg:pb-0">
              <div className="flex min-w-max flex-1 items-center px-1 lg:min-w-0 lg:w-full">
              {WORKFLOW_STEPS.map(({ label, Icon }, i) => (
                <Fragment key={label}>
                  <WorkflowStepCard
                    label={label}
                    Icon={Icon}
                    index={i}
                    step={step}
                    total={WORKFLOW_STEPS.length}
                  />
                  {i < WORKFLOW_STEPS.length - 1 ? (
                    <WorkflowConnector index={i} step={step} />
                  ) : null}
                </Fragment>
              ))}
              </div>
            </div>
          </motion.div>
        </LayoutGroup>
      </div>
    </div>
  );
}
