"use client";

import { motion } from "framer-motion";

/**
 * Soft blue radial glow behind the auth column (z-[5]).
 * Parent hero should be `relative`; floating layer uses z-0 below this.
 */
export function SpotlightGlow() {
  return (
    <motion.div
      className="pointer-events-none absolute left-1/2 top-1/2 z-[5] h-[min(500px,92vw)] w-[min(500px,92vw)] max-h-[500px] max-w-[500px] -translate-x-1/2 translate-y-6 md:translate-y-8"
      aria-hidden
      initial={false}
      animate={{ scale: [1, 1.05, 1] }}
      transition={{
        duration: 6,
        repeat: Infinity,
        ease: "easeInOut",
      }}
    >
      <div
        className="h-full w-full rounded-full opacity-[0.36] blur-[56px] md:opacity-[0.42]"
        style={{
          background:
            "radial-gradient(circle, rgba(59,130,246,0.26) 0%, rgba(59,130,246,0.09) 40%, transparent 72%)",
        }}
      />
    </motion.div>
  );
}
