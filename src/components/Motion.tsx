import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

export function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 56, rotateX: -5, clipPath: "inset(0 0 18% 0)" }}
      whileInView={reduce ? undefined : { opacity: 1, y: 0, rotateX: 0, clipPath: "inset(0 0 0% 0)" }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
      style={{ transformPerspective: 1000 }}
    >
      {children}
    </motion.div>
  );
}

export function SectionHeading({ index, eyebrow, title, body }: { index: string; eyebrow: string; title: string; body: string }) {
  return (
    <Reveal className="mb-10 grid gap-6 border-t border-white/10 pt-6 md:grid-cols-[0.34fr_1fr] md:gap-12">
      <div className="flex items-center gap-3 md:block">
        <span className="font-mono text-xs text-electric">{index}</span>
        <p className="mt-0 text-[11px] font-semibold tracking-[0.18em] text-slate-500 md:mt-3" dir="ltr">{eyebrow}</p>
      </div>
      <div>
        <h2 className="max-w-3xl text-3xl font-bold leading-[1.35] tracking-tight text-white md:text-5xl">{title}</h2>
        <p className="mt-5 max-w-2xl text-sm leading-8 text-slate-400 md:text-base">{body}</p>
      </div>
    </Reveal>
  );
}

export function StatusPill({ children, tone = "blue" }: { children: ReactNode; tone?: "blue" | "green" | "amber" | "red" | "slate" }) {
  const tones = {
    blue: "border-electric/30 bg-electric/10 text-sky-300",
    green: "border-emerald-400/25 bg-emerald-400/10 text-emerald-300",
    amber: "border-amber-400/25 bg-amber-400/10 text-amber-300",
    red: "border-rose-400/25 bg-rose-400/10 text-rose-300",
    slate: "border-white/10 bg-white/[0.04] text-slate-400",
  };
  return <span className={`inline-flex w-fit items-center rounded-full border px-3 py-1 text-[11px] font-semibold ${tones[tone]}`}>{children}</span>;
}
