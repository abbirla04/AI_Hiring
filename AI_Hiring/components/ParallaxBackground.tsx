"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";

export type ParallaxContextValue = {
  /** Normalized roughly -0.6 … 0.6 from viewport center, spring-smoothed */
  px: MotionValue<number>;
  py: MotionValue<number>;
};

const ParallaxContext = createContext<ParallaxContextValue | null>(null);

export function useParallax(): ParallaxContextValue {
  const ctx = useContext(ParallaxContext);
  if (!ctx) {
    throw new Error("useParallax must be used within ParallaxBackground");
  }
  return ctx;
}

type ParallaxBackgroundProps = {
  children: ReactNode;
};

/**
 * Tracks pointer position (window) and exposes spring-smoothed parallax values.
 * Renders a very light base layer + subtle drifting highlight (Linear-style depth).
 */
export function ParallaxBackground({ children }: ParallaxBackgroundProps) {
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const px = useSpring(rawX, { stiffness: 28, damping: 20, mass: 0.45 });
  const py = useSpring(rawY, { stiffness: 28, damping: 20, mass: 0.45 });

  const rafRef = useRef<number>(0);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        const nx = (e.clientX / window.innerWidth - 0.5) * 2;
        const ny = (e.clientY / window.innerHeight - 0.5) * 2;
        rawX.set(nx * 0.55);
        rawY.set(ny * 0.55);
      });
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(rafRef.current);
    };
  }, [rawX, rawY]);

  const value = useMemo(() => ({ px, py }), [px, py]);

  const orbX = useTransform(px, (v) => v * 18);
  const orbY = useTransform(py, (v) => v * 14);

  return (
    <ParallaxContext.Provider value={value}>
      <div className="fixed inset-0 z-0 bg-[#f4f5f7]" aria-hidden />

      <motion.div
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        aria-hidden
        style={{ x: orbX, y: orbY }}
      >
        <div className="absolute left-1/2 top-[18%] h-[min(52vw,420px)] w-[min(90vw,720px)] -translate-x-1/2 rounded-full bg-gradient-to-br from-blue-100/35 via-indigo-50/25 to-transparent blur-3xl" />
        <div className="absolute bottom-[8%] right-[5%] h-[min(40vw,320px)] w-[min(55vw,480px)] rounded-full bg-gradient-to-tl from-slate-200/30 to-transparent blur-3xl" />
      </motion.div>

      {children}
    </ParallaxContext.Provider>
  );
}
