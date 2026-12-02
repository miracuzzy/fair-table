"use client";
import { useEffect } from "react";
import { motion, useSpring, useTransform } from "motion/react";

/** A number that glides to its new value instead of jumping. */
export function AnimatedNumber({
  value,
  format,
  className,
  style,
  stiffness = 90,
  damping = 20,
}: {
  value: number;
  format: (n: number) => string;
  className?: string;
  style?: React.CSSProperties;
  stiffness?: number;
  damping?: number;
}) {
  const spring = useSpring(value, { stiffness, damping, mass: 0.9 });
  const text = useTransform(spring, (v) => format(v));
  useEffect(() => {
    spring.set(value);
  }, [spring, value]);
  return (
    <motion.span className={className} style={style} aria-hidden>
      {text}
    </motion.span>
  );
}
