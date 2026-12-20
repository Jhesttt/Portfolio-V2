"use client";

import { motion, useMotionValue, useScroll, useSpring, useTransform } from "motion/react";
import Image from "next/image";
import { useEffect, useSyncExternalStore } from "react";
import { profile } from "@/lib/data/profile";
import { IMAGE_QUALITY } from "@/lib/images";
import { stage } from "@/lib/motion";

/**
 * Hero centrepiece: the cutout portrait standing in a forest arch, his head rising above it.
 *
 *  - Load (CSS, see .stage-arch / .stage-portrait): the arch grows up from the floor line, then the portrait rises.
 *  - Mouse: portrait and arch drift in opposite directions and a mint glow follows the pointer, so the stage has depth.
 *  - Scroll: the portrait sinks behind the floor line (the stage clips below it) faster than the arch, which also
 *    settles a little. The hero hands over to the next section instead of ending at a hard edge.
 *  - Reduced motion: no drift and no scroll travel; the stage is still.
 *
 * Pointer and scroll positions are motion values, so neither re-renders React.
 */

const REDUCE = "(prefers-reduced-motion: reduce)";

function useReducedMotionPref() {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(REDUCE);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(REDUCE).matches,
    () => false,
  );
}

export function HeroStage() {
  const reduce = useReducedMotionPref();
  const portrait = profile.heroPortrait;

  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, stage.pointerSpring);
  const sy = useSpring(py, stage.pointerSpring);

  const { scrollY } = useScroll();
  const { range, portraitSink, archSink, archScale } = stage.scroll;
  const sink = useTransform(scrollY, [0, range], [0, reduce ? 0 : portraitSink], { clamp: true });
  const archY = useTransform(scrollY, [0, range], [0, reduce ? 0 : archSink], { clamp: true });
  const archS = useTransform(scrollY, [0, range], [1, reduce ? 1 : archScale], { clamp: true });

  const portraitX = useTransform(sx, (v) => v * stage.pointer.portrait);
  const portraitY = useTransform(() => sy.get() * stage.pointer.portrait * 0.5 + sink.get());
  const archX = useTransform(sx, (v) => v * stage.pointer.arch);
  const glowX = useTransform(sx, (v) => v * stage.pointer.glow);
  const glowY = useTransform(sy, (v) => v * stage.pointer.glow);

  useEffect(() => {
    if (reduce) return;
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      px.set(event.clientX / window.innerWidth - 0.5);
      py.set(event.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduce, px, py]);

  return (
    // Clip only below the floor line: the head may rise above the arch, the body sinks out of view on scroll.
    <div className="relative mx-auto aspect-[0.8] w-full max-w-[24rem] [clip-path:inset(-50%_-50%_0_-50%)] lg:max-w-none">
      {/* Arch */}
      <div aria-hidden className="stage-arch absolute inset-x-[6%] bottom-0 h-[76%]">
        <motion.div style={{ x: archX, y: archY, scale: archS }} className="relative h-full origin-bottom">
          {/* Outline arch, a bezel's width outside the fill: the site's double-bezel shape in arch form. */}
          <div className="absolute -inset-x-2 -top-2 bottom-0 rounded-t-full border border-b-0 border-glass-line" />
          <div className="absolute inset-0 overflow-hidden rounded-t-full bg-linear-to-b from-jade-500 via-forest-600 to-forest-700 inset-shadow-edge">
            {/* Sunrise rings, centred on the floor line. */}
            <div className="absolute inset-0 bg-[repeating-radial-gradient(circle_at_50%_100%,transparent_0_34px,color-mix(in_srgb,var(--color-mint-200)_9%,transparent)_34px_35px)]" />
            {/* Mint glow that follows the pointer. */}
            <motion.div
              style={{ x: glowX, y: glowY }}
              className="absolute top-[8%] left-1/2 size-[70%] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--color-mint-200)_45%,transparent),transparent)]"
            />
          </div>
        </motion.div>
      </div>

      {/* Portrait */}
      <div className="stage-portrait absolute inset-0">
        <motion.div style={{ x: portraitX, y: portraitY }} className="relative h-full" data-cursor="Hi there!">
          <Image
            src={portrait.src}
            alt={portrait.alt}
            fill
            priority
            quality={IMAGE_QUALITY}
            sizes="(min-width: 1024px) 440px, 90vw"
            className="object-contain object-bottom select-none"
            draggable={false}
          />
        </motion.div>
      </div>
    </div>
  );
}
