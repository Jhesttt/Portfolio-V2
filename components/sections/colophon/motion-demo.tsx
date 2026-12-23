"use client";

import { MotionConfig, motion, useInView, type Transition } from "motion/react";
import { useRef, useState, useSyncExternalStore } from "react";
import { duration, ease, spring } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * Plays the site's real presets from lib/motion.ts side by side. Each bar fills with scaleX (transform only,
 * per the motion rules) so the curve is visible. The "Reduced motion" mode forces Motion's reduced mode,
 * which drops the transform and keeps the fade: the same thing visitors with that OS setting get.
 * Visitors who already have that setting start in the reduced view; "Full motion" plays only when they
 * explicitly pick it (MotionConfig "never" is scoped to this demo).
 */

const bezier = (curve: readonly number[]) => `cubic-bezier(${curve.join(", ")})`;

const presets: { name: string; use: string; value: string; transition: Transition }[] = [
  {
    name: "ease.settle",
    use: "Entrances: fast start, long soft landing",
    value: bezier(ease.settle),
    transition: { duration: duration.slow, ease: ease.settle },
  },
  {
    name: "ease.inertia",
    use: "Nav, menus and overlays",
    value: bezier(ease.inertia),
    transition: { duration: duration.slow, ease: ease.inertia },
  },
  {
    name: "ease.exit",
    use: "Exits only: slow start, quick departure",
    value: bezier(ease.exit),
    transition: { duration: duration.base, ease: ease.exit },
  },
  {
    name: "spring.soft",
    use: "Cards settling into place",
    value: `stiffness ${spring.soft.stiffness}, damping ${spring.soft.damping}`,
    transition: spring.soft,
  },
  {
    name: "spring.snappy",
    use: "Toggles and the active nav marker",
    value: `stiffness ${spring.snappy.stiffness}, damping ${spring.snappy.damping}`,
    transition: spring.snappy,
  },
  {
    name: "spring.pop",
    use: "Timeline nodes popping in",
    value: `stiffness ${spring.pop.stiffness}, damping ${spring.pop.damping}`,
    transition: spring.pop,
  },
];

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function readReducedMotion() {
  return window.matchMedia(REDUCED_QUERY).matches;
}

type Mode = "full" | "reduced";

const modes: { value: Mode; label: string; note: string }[] = [
  {
    value: "full",
    label: "Full motion",
    note: "Full motion: each bar grows with its preset's timing, so you can compare the curves.",
  },
  {
    value: "reduced",
    label: "Reduced motion",
    note: "Reduced motion: what visitors with their device's Reduce Motion setting turned on see. Nothing moves, and every bar still appears with a fade.",
  },
];

export function MotionDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const [run, setRun] = useState(0);
  // Visitors who already reduce motion start in the reduced view and only see full motion if they pick it.
  // useSyncExternalStore (not Motion's useReducedMotion): hydration uses the server value, then switches,
  // so the server and client HTML match.
  const prefersReduced = useSyncExternalStore(subscribeReducedMotion, readReducedMotion, () => false);
  const [choice, setChoice] = useState<Mode | null>(null);
  const mode: Mode = choice ?? (prefersReduced ? "reduced" : "full");
  const current = modes.find((m) => m.value === mode)!;

  return (
    <div ref={ref} className="rounded-card border border-glass-line bg-glass p-1.5 shadow-soft">
      <div className="rounded-core bg-surface/60 p-6 inset-shadow-edge sm:p-8">
        <div className="flex flex-wrap items-center gap-3">
          <div role="group" aria-label="Motion mode" className="inline-flex rounded-full border border-line-strong p-1">
            {modes.map((m) => (
              <button
                key={m.value}
                type="button"
                aria-pressed={mode === m.value}
                onClick={() => {
                  setChoice(m.value);
                  setRun((n) => n + 1);
                }}
                className={cn(
                  "min-h-10 rounded-full px-4 text-small font-medium transition-colors duration-300",
                  mode === m.value ? "bg-brand text-on-brand" : "text-fg-muted hover:text-fg",
                )}
              >
                {m.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setRun((n) => n + 1)}
            className="inline-flex min-h-11 items-center rounded-full border border-line-strong px-5 text-small font-medium text-fg transition-colors duration-300 hover:bg-surface-hover"
          >
            Replay
          </button>
        </div>
        <p aria-live="polite" className="mt-4 max-w-2xl text-small text-fg-muted">
          {current.note}
        </p>

        <MotionConfig reducedMotion={mode === "reduced" ? "always" : "never"}>
          <ul className="mt-8 divide-y divide-line">
            {presets.map((preset) => (
              <li key={preset.name} className="grid gap-3 py-4 md:grid-cols-12 md:items-center md:gap-6">
                <div className="md:col-span-5">
                  <p className="font-mono text-small text-fg">{preset.name}</p>
                  <p className="mt-0.5 text-small text-fg-muted">{preset.use}</p>
                  <p className="mt-0.5 font-mono text-micro tracking-normal text-fg-subtle">{preset.value}</p>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-chip md:col-span-7" aria-hidden>
                  <motion.div
                    key={run}
                    className="h-full origin-left rounded-full bg-accent"
                    initial={{ scaleX: 0, opacity: 0 }}
                    animate={inView ? { scaleX: 1, opacity: 1 } : undefined}
                    transition={{ ...preset.transition, opacity: { duration: duration.base } }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </MotionConfig>
      </div>
    </div>
  );
}
