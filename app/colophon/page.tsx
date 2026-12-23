import type { Metadata } from "next";
import { PageTransition } from "@/components/layout/page-transition";
import { MotionDemo } from "@/components/sections/colophon/motion-demo";
import { PageIntro } from "@/components/sections/shared/page-intro";
import { GlassCard } from "@/components/ui/glass-card";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { lighthouse, rules, stack, typefaces } from "@/lib/data/colophon";
import { checkPairs, extremes, palette, themes, typeScale, type ThemeName } from "@/lib/design-tokens";
import { pageMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const metadata: Metadata = pageMetadata({
  title: "How this site is built",
  description:
    "The design system behind Jhestin Digap's portfolio: color tokens with measured WCAG contrast in both themes, three typefaces, named motion presets and the rules the site follows.",
  path: "/colophon",
});

const container = "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8";

/** The four colors from the brief, then every shade the site derives from them. */
const brandColors = [
  { token: "ink-900", name: "Ink", role: "Dark background" },
  { token: "forest-600", name: "Forest", role: "Brand and buttons" },
  { token: "jade-500", name: "Jade", role: "Accents and gradients" },
  { token: "mint-300", name: "Mint", role: "Highlights and dark-mode accent" },
];

/** Tailwind needs literal class names, so each semantic token maps to its utility here. */
const textClass: Record<string, string> = {
  fg: "text-fg",
  "fg-muted": "text-fg-muted",
  "fg-subtle": "text-fg-subtle",
  accent: "text-accent",
  link: "text-link",
  "on-brand": "text-on-brand",
  "on-highlight": "text-on-highlight",
};
const bgClass: Record<string, string> = {
  bg: "bg-bg",
  surface: "bg-surface",
  brand: "bg-brand",
  highlight: "bg-highlight",
};

const formatRatio = (n: number) => `${n.toFixed(2)}:1`;

function ThemePanel({ theme }: { theme: ThemeName }) {
  const pairs = checkPairs(theme);
  return (
    <div data-theme={theme} className="rounded-card border border-line bg-bg p-1.5 text-fg">
      <div className="rounded-core p-5 sm:p-6">
        <p className="flex items-center justify-between gap-4">
          <span className="font-display text-h3 font-semibold">{theme === "light" ? "Light" : "Dark"}</span>
          <span className="font-mono text-small text-fg-subtle">bg {palette[themes[theme].bg]}</span>
        </p>
        <ul className="mt-5 space-y-2">
          {pairs.map((pair) => (
            <li
              key={pair.label}
              className={cn("flex items-center gap-4 rounded-2xl border border-line px-4 py-3", bgClass[pair.bg])}
            >
              <span aria-hidden className={cn("w-10 shrink-0 font-display text-h3 font-semibold", textClass[pair.fg])}>
                Aa
              </span>
              <span className="min-w-0 flex-1">
                <span className={cn("block text-small font-medium", textClass[pair.fg])}>{pair.label}</span>
                <span className={cn("block font-mono text-micro tracking-normal opacity-80", textClass[pair.fg])}>
                  {pair.fg} on {pair.bg}
                </span>
              </span>
              <span className={cn("shrink-0 text-right font-mono text-small", textClass[pair.fg])}>
                {formatRatio(pair.ratio)}
                <span className="block text-micro tracking-normal">{pair.passesAA ? "AA pass" : "Below AA"}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function ColophonPage() {
  const allPass = (["light", "dark"] as const).every((t) => checkPairs(t).every((p) => p.passesAA));
  const lowest = Math.min(...(["light", "dark"] as const).flatMap((t) => checkPairs(t).map((p) => p.ratio)));
  const { darkest, lightest } = extremes();
  const ramp = Object.entries(palette);

  return (
    <PageTransition>
      <PageIntro id="colophon-title" label="Colophon" title="How this site is built, down to the last color.">
        Every color, font and animation here follows one small set of rules. The values on this page are read
        from the site&apos;s own stylesheet and motion file when it builds, so they always match what you see.
      </PageIntro>

      <section aria-labelledby="color" className={`${container} pt-section`}>
        <SectionHeading
          id="color"
          title={
            allPass
              ? "Every text color passes WCAG AA in both themes."
              : "Text contrast, measured in both themes."
          }
          description={`Seven text pairs, checked in light and dark. The lowest ratio is ${formatRatio(lowest)}, against the 4.5:1 that AA asks for.`}
        />

        <Reveal className="mt-12">
          <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {brandColors.map((c) => (
              <li key={c.token} className="rounded-card border border-line bg-surface/60 p-1.5">
                <span
                  aria-hidden
                  className="block h-24 rounded-core border border-line sm:h-28"
                  style={{ backgroundColor: palette[c.token] }}
                />
                <span className="block px-3 pt-3 pb-2">
                  <span className="block font-medium text-fg">{c.name}</span>
                  <span className="block font-mono text-small text-fg-subtle">{palette[c.token]}</span>
                  <span className="mt-1 block text-small text-fg-muted">{c.role}</span>
                </span>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal className="mt-6">
          <ul aria-label="Full palette" className="flex flex-wrap gap-1.5">
            {ramp.map(([token, hex]) => (
              <li
                key={token}
                title={`${token} ${hex}`}
                className="size-7 rounded-lg border border-line"
                style={{ backgroundColor: hex }}
              >
                <span className="sr-only">
                  {token} {hex}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4 max-w-2xl text-small text-fg-muted">
            {ramp.length} shades, none of them pure black or white. The darkest is {darkest[0]} (
            <span className="font-mono">{darkest[1]}</span>) and the lightest is {lightest[0]} (
            <span className="font-mono">{lightest[1]}</span>). Shadows are tinted with ink too.
          </p>
        </Reveal>

        <Reveal className="mt-10 grid gap-4 lg:grid-cols-2">
          <ThemePanel theme="light" />
          <ThemePanel theme="dark" />
        </Reveal>
      </section>

      <section aria-labelledby="type" className={`${container} pt-section`}>
        <SectionHeading
          id="type"
          title="Three typefaces, each with one job."
          description="Large headings scale fluidly with clamp() from a phone to a wide screen, while body and label sizes stay fixed for steady reading."
        />
        <Stagger className="mt-12 grid gap-4 lg:grid-cols-3">
          {typefaces.map((face) => (
            <StaggerItem key={face.name}>
              <GlassCard as="article" className="h-full" coreClassName="flex h-full flex-col p-6 sm:p-8">
                <p className="text-small text-accent">{face.role}</p>
                <h3 className="mt-1 text-h3 font-semibold text-fg">{face.name}</h3>
                <p className={cn("mt-6 text-h2 text-fg", face.className)}>{face.sample}</p>
                <p className="mt-auto pt-6 text-small text-fg-muted">{face.why}</p>
              </GlassCard>
            </StaggerItem>
          ))}
        </Stagger>

        <Reveal className="mt-6">
          <GlassCard coreClassName="p-2 sm:p-3">
            <ul className="divide-y divide-line">
              {typeScale.map((step) => (
                <li key={step.name} className="grid gap-1 px-4 py-4 sm:grid-cols-12 sm:items-baseline sm:gap-6">
                  <span className="font-mono text-small text-fg sm:col-span-2">text-{step.name}</span>
                  <span className="font-mono text-micro tracking-normal break-all text-fg-subtle sm:col-span-4">
                    {step.value}
                  </span>
                  <span
                    className="truncate font-display font-semibold text-fg sm:col-span-6"
                    style={{ fontSize: `var(--text-${step.name})`, lineHeight: 1.15 }}
                  >
                    Jhestin Digap
                  </span>
                </li>
              ))}
            </ul>
          </GlassCard>
        </Reveal>
      </section>

      <section aria-labelledby="motion" className={`${container} pt-section`}>
        <SectionHeading
          id="motion"
          title="Every animation comes from one file of named presets."
          description="Components import their timing from lib/motion.ts and never hand-roll a transition. These six run most of the site. Replay them, or switch to reduced motion to see the version for visitors who reduce motion on their device."
        />
        <Reveal className="mt-12">
          <MotionDemo />
        </Reveal>
      </section>

      <section aria-labelledby="rules" className={`${container} pt-section`}>
        <SectionHeading
          id="rules"
          title="Rules the site holds itself to."
          description="Each one is enforced in code, so a new section inherits it without anyone remembering."
        />
        <Stagger className="mt-12 grid gap-x-12 gap-y-10 md:grid-cols-2">
          {rules.map((rule) => (
            <StaggerItem key={rule.title} className="border-t border-line pt-6">
              <h3 className="text-h3 font-semibold text-fg">{rule.title}</h3>
              <p className="mt-3 text-small text-fg-muted">{rule.body}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <section aria-labelledby="stack" className={`${container} pt-section`}>
        <SectionHeading
          id="stack"
          title="A small stack, and it scores 99 to 100 on Lighthouse."
          description={`${lighthouse.measured}.`}
        />
        <Reveal className="mt-12 grid gap-4 lg:grid-cols-12">
          <GlassCard className="lg:col-span-4" coreClassName="grid h-full grid-cols-2 gap-6 p-6 sm:p-8">
            {lighthouse.scores.map((score) => (
              <div key={score.label}>
                <p className="font-display text-h1 font-semibold text-fg">{score.value}</p>
                <p className="text-small text-fg-muted">{score.label}</p>
              </div>
            ))}
          </GlassCard>
          <GlassCard className="lg:col-span-8" coreClassName="p-2 sm:p-3">
            <dl className="grid sm:grid-cols-2">
              {stack.map((item) => (
                <div key={item.name} className="px-4 py-4 sm:px-5">
                  <dt className="font-medium text-fg">{item.name}</dt>
                  <dd className="mt-1 text-small text-fg-muted">{item.role}</dd>
                </div>
              ))}
            </dl>
          </GlassCard>
        </Reveal>
      </section>
    </PageTransition>
  );
}
