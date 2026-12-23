import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Reads the design tokens straight out of app/globals.css so the colophon can never drift from the site.
 * Synchronous read at module scope: Next prerenders the page and the values land in the static HTML.
 */
const css = readFileSync(join(process.cwd(), "app", "globals.css"), "utf8");

/** Raw palette: every `--color-family-shade: #hex` in the @theme block. */
export const palette: Record<string, string> = Object.fromEntries(
  [...css.matchAll(/--color-([a-z]+-\d+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2].toLowerCase()]),
);

function block(startMarker: string, endMarker: string) {
  const start = css.indexOf(startMarker);
  const end = css.indexOf(endMarker, start);
  if (start === -1 || end === -1) throw new Error(`design-tokens: marker not found (${startMarker})`);
  return css.slice(start, end);
}

/** Semantic tokens that point straight at a palette colour, e.g. `--fg: var(--color-ink-900)`. */
function semantic(source: string): Record<string, string> {
  return Object.fromEntries(
    [...source.matchAll(/--([a-z-]+):\s*var\(--color-([a-z]+-\d+)\);/g)].map((m) => [m[1], m[2]]),
  );
}

export type ThemeName = "light" | "dark";

export const themes: Record<ThemeName, Record<string, string>> = {
  light: semantic(block("/* Semantic tokens: light", "/* Semantic tokens: dark")),
  dark: semantic(block("/* Semantic tokens: dark", "/* Transparency is a user setting")),
};

/**
 * Type scale: `--text-name: value` (the size only, not its line-height or tracking companions).
 * `display` is defined in globals.css but no component uses it, so it's left out of the published scale.
 */
const unusedTextSteps = new Set(["display"]);
export const typeScale = [...css.matchAll(/--text-([a-z0-9]+):\s*([^;]+);/g)]
  .map((m) => ({ name: m[1], value: m[2].trim() }))
  .filter((step) => !unusedTextSteps.has(step.name));

// WCAG 2.x relative luminance and contrast ratio.
function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Text-on-background pairs the site actually uses, checked in both themes. */
export const textPairs = [
  { fg: "fg", bg: "bg", label: "Body text" },
  { fg: "fg-muted", bg: "bg", label: "Secondary text" },
  { fg: "fg-subtle", bg: "surface", label: "Labels on cards" },
  { fg: "accent", bg: "bg", label: "Accent text" },
  { fg: "link", bg: "bg", label: "Links" },
  { fg: "on-brand", bg: "brand", label: "Primary button" },
  { fg: "on-highlight", bg: "highlight", label: "Highlight pill" },
] as const;

export function checkPairs(theme: ThemeName) {
  const tokens = themes[theme];
  return textPairs.map((pair) => {
    const fg = palette[tokens[pair.fg]];
    const bg = palette[tokens[pair.bg]];
    if (!fg || !bg) throw new Error(`design-tokens: ${theme} ${pair.fg} on ${pair.bg} does not resolve to a hex`);
    const ratio = contrast(fg, bg);
    return { ...pair, fgHex: fg, bgHex: bg, ratio, passesAA: ratio >= 4.5 };
  });
}

/** The darkest and lightest colours in the palette, to prove neither is pure black or white. */
export function extremes() {
  const sorted = Object.entries(palette).sort((a, b) => luminance(a[1]) - luminance(b[1]));
  return { darkest: sorted[0], lightest: sorted[sorted.length - 1] };
}
