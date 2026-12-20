"use client";

import { ArrowUpRight } from "@phosphor-icons/react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { spring } from "@/lib/motion";

/**
 * "Lens" cursor: a dot pinned to the pointer and a ring that trails it and changes with what is underneath.
 *
 *  - Plain page: dot + thin ring.
 *  - Links and buttons: the ring grows and fills, the dot fades.
 *  - Elements with data-cursor="Label": a pill with that label (data-cursor-icon="arrow" adds an arrow).
 *    The label is re-read when the attribute changes, so a button can switch it after a click.
 *  - Iframes and leaving the window: the cursor fades out and the native one takes over.
 *
 * Only for a mouse or trackpad (hover: hover, pointer: fine); touch devices never mount it. The native cursor is
 * hidden by a class on <html> that is added only once this component is running, so without JavaScript the native
 * cursor stays. Movement writes motion values, never React state, so moving the pointer does not re-render.
 * Reduced motion keeps the look but drops the trail and the morph animation.
 */

const FINE_POINTER = "(hover: hover) and (pointer: fine)";
const INTERACTIVE = "a, button, [role='button'], label, summary, select";
const TEXT_ENTRY = "input, textarea, [contenteditable='true']";

type Mode = { kind: "default" } | { kind: "link" } | { kind: "label"; text: string; arrow: boolean } | { kind: "hidden" };

function subscribeFinePointer(callback: () => void) {
  const query = window.matchMedia(FINE_POINTER);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

export function CustomCursor() {
  const enabled = useSyncExternalStore(
    subscribeFinePointer,
    () => window.matchMedia(FINE_POINTER).matches,
    () => false,
  );
  return enabled ? <Lens /> : null;
}

function modeFor(target: EventTarget | null): Mode {
  if (!(target instanceof Element)) return { kind: "default" };
  if (target.closest("iframe")) return { kind: "hidden" };
  if (target.closest(TEXT_ENTRY)) return { kind: "hidden" };

  const labelled = target.closest<HTMLElement>("[data-cursor]");
  if (labelled?.dataset.cursor) {
    return { kind: "label", text: labelled.dataset.cursor, arrow: labelled.dataset.cursorIcon === "arrow" };
  }
  if (target.closest(INTERACTIVE)) return { kind: "link" };
  return { kind: "default" };
}

function Lens() {
  const reduce = useReducedMotion() ?? false;
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const trailX = useSpring(x, spring.cursorTrail);
  const trailY = useSpring(y, spring.cursorTrail);

  const [visible, setVisible] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [mode, setMode] = useState<Mode>({ kind: "default" });
  const hovered = useRef<Element | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("has-custom-cursor");

    // Re-read the label when the hovered element changes it (e.g. Copy -> Copied, Lights off -> Lights on).
    const observer = new MutationObserver(() => setMode(modeFor(hovered.current)));

    function track(target: EventTarget | null) {
      const el = target instanceof Element ? (target.closest("[data-cursor]") ?? target) : null;
      if (el !== hovered.current) {
        observer.disconnect();
        hovered.current = el;
        if (el) observer.observe(el, { attributes: true, attributeFilter: ["data-cursor"] });
      }
      setMode(modeFor(target));
    }

    function onMove(event: PointerEvent) {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
      x.set(event.clientX);
      y.set(event.clientY);
      setVisible(true);
    }
    const onOver = (event: PointerEvent) => track(event.target);
    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);
    const onLeave = () => setVisible(false);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    root.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);

    return () => {
      root.classList.remove("has-custom-cursor");
      observer.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      root.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
    };
  }, [x, y]);

  const shown = visible && mode.kind !== "hidden";
  const isLink = mode.kind === "link";
  const isLabel = mode.kind === "label";
  const morph = reduce ? { duration: 0 } : spring.cursorMorph;
  const ringScale = isLabel ? 0.4 : isLink ? 1.7 : 1;

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[9999]">
      {/* Ring (and label pill), trailing */}
      <motion.div className="absolute left-0 top-0" style={{ x: reduce ? x : trailX, y: reduce ? y : trailY }}>
        <motion.div
          className="cursor-ring absolute -left-[17px] -top-[17px] size-[34px] rounded-full border"
          data-active={isLink || undefined}
          initial={false}
          animate={{
            opacity: shown && !isLabel ? 1 : 0,
            scale: pressed ? ringScale * 0.85 : ringScale,
          }}
          transition={morph}
        />
        <AnimatePresence>
          {shown && mode.kind === "label" && (
            <motion.div
              key="label"
              className="absolute left-0 top-0 flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-brand px-4 py-2 text-small font-medium text-on-brand shadow-lift"
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: pressed ? 0.92 : 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
              transition={morph}
            >
              {mode.text}
              {mode.arrow && <ArrowUpRight weight="bold" size={14} />}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Dot, pinned to the pointer */}
      <motion.div className="absolute left-0 top-0" style={{ x, y }}>
        <motion.div
          className="absolute -left-[3px] -top-[3px] size-[6px] rounded-full bg-accent"
          initial={false}
          animate={{ opacity: shown && mode.kind === "default" ? 1 : 0, scale: pressed ? 0.6 : 1 }}
          transition={morph}
        />
      </motion.div>
    </div>
  );
}
