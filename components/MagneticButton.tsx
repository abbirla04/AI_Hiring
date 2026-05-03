"use client";

import { useCallback, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, type HTMLMotionProps } from "framer-motion";

type MagneticButtonProps = HTMLMotionProps<"button">;

const spring = { stiffness: 340, damping: 24, mass: 0.32 };

/**
 * Primary action that subtly eases toward the pointer while hovered (Linear-style micro-interaction).
 */
export function MagneticButton({
  className,
  children,
  disabled,
  onPointerLeave,
  type = "button",
  ...rest
}: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, spring);
  const sy = useSpring(y, spring);
  const [hover, setHover] = useState(false);

  const onMove = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      if (disabled || !hover || !ref.current) return;
      const r = ref.current.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const pull = 0.24;
      const cap = 11;
      const dx = Math.max(-cap, Math.min(cap, (e.clientX - cx) * pull));
      const dy = Math.max(-cap, Math.min(cap, (e.clientY - cy) * pull));
      x.set(dx);
      y.set(dy);
    },
    [disabled, hover, x, y],
  );

  const onLeave = (e: React.PointerEvent<HTMLButtonElement>) => {
    setHover(false);
    x.set(0);
    y.set(0);
    onPointerLeave?.(e);
  };

  return (
    <motion.button
      ref={ref}
      type={type}
      disabled={disabled}
      className={className}
      style={{ x: sx, y: sy }}
      onPointerEnter={() => {
        if (!disabled) setHover(true);
      }}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      {...rest}
    >
      {children}
    </motion.button>
  );
}
