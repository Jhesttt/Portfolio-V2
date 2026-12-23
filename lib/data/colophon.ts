/**
 * Colophon copy. Token values are NOT written here: the page reads them from app/globals.css and
 * lib/motion.ts. Each rule below describes code that exists (sources in the comments).
 */

export const typefaces = [
  {
    name: "Bricolage Grotesque",
    role: "Headings",
    className: "font-display font-semibold",
    sample: "Things I've designed and built.",
    why: "A grotesque with slightly quirky curves, so headings feel designed without turning into a display font.",
  },
  {
    name: "Hanken Grotesk",
    role: "Body text",
    className: "font-sans",
    sample: "Sellers enter what they pay for ingredients and packaging.",
    why: "Open shapes and an even rhythm that stay readable at 14px on a phone.",
  },
  {
    name: "JetBrains Mono",
    role: "Dates, numbers and code",
    className: "font-mono whitespace-pre-line",
    sample: "Oct 2025\nJun 2024\nAug 2021",
    why: "Every character is the same width, so dates and figures line up down a column.",
  },
] as const;

export type Rule = { title: string; body: string };

export const rules: Rule[] = [
  {
    // components/layout/site-nav.tsx, components/sections/projects/featured-project.tsx (GlassCard blur)
    title: "Real blur on three surfaces only",
    body: "Backdrop blur is expensive on mid-range phones, so it's limited to the nav, the mobile menu and the Projects feature card. Every other card uses a translucent fill over a static gradient that paints once and never repaints on scroll.",
  },
  {
    // components/ui/intro.tsx
    title: "Headlines never wait for JavaScript",
    body: "Above-the-fold text fades in with plain CSS from the first paint. A JavaScript entrance once kept the Home headline invisible for about 4 seconds on a throttled phone, and that headline was the page's largest paint.",
  },
  {
    // lib/motion.ts header comment
    title: "Only transform and opacity animate",
    body: "Width, height and position never animate, so motion stays on the GPU. Entrances settle and exits accelerate away, and nothing uses linear or ease-in-out timing.",
  },
  {
    // components/providers/motion-provider.tsx, app/globals.css (prefers-reduced-transparency)
    title: "System settings win",
    body: "With reduced motion on, movement is dropped and fades stay, so no content disappears. With reduced transparency on, glass turns into solid surfaces and the blur goes away.",
  },
  {
    // app/globals.css shape lock, components/ui/glass-card.tsx
    title: "Pills for actions, squircles for containers",
    body: "Buttons and chips are fully rounded. Cards are a 28px shell holding a 22px core, a 6px bezel that keeps the corners concentric.",
  },
  {
    // app/layout.tsx (next-themes), components/layout/theme-toggle.tsx
    title: "Theme switching without a flash",
    body: "The saved theme is applied before the first paint, so a dark-mode visitor never sees a light page first. The toggle reveals the new theme in a circle from the button using the View Transitions API.",
  },
];

export const lighthouse = {
  measured: "Home page, desktop, measured 21 Dec 2026",
  scores: [
    { label: "Performance", value: 99 },
    { label: "Accessibility", value: 100 },
    { label: "Best practices", value: 100 },
    { label: "SEO", value: 100 },
  ],
};

export const stack = [
  { name: "Next.js 16", role: "App Router, every page prerendered as static HTML" },
  { name: "React 19 and TypeScript", role: "Typed components, content kept in data files" },
  { name: "Tailwind CSS 4", role: "Design tokens as CSS variables, exposed as utilities" },
  { name: "Motion", role: "Scroll reveals and springs from one shared preset file" },
  { name: "next-themes", role: "Light and dark mode, saved per visitor" },
  { name: "Phosphor Icons and Simple Icons", role: "Interface icons and technology logos" },
  { name: "Vercel", role: "Hosting, deployed on every push to main" },
] as const;
