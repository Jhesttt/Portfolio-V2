"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * A live slice of Presyo's costing engine (lib/costing/engine.ts in the Presyo repo): priceForMargin,
 * marginAtPrice and applyChannelFee, run on the sample product from Presyo's spec. Presyo itself uses
 * decimal.js; this demo uses plain numbers and rounds only for display, which is exact to the centavo
 * at these magnitudes. The note under the card says so.
 *
 * Widths of the bar segments snap rather than animate (motion rules: transform and opacity only).
 */

type TaxMode = "none" | "percentage_3" | "vat_12";

const costLines = [
  { label: "Ingredients", value: 6.42, swatch: "bg-jade-600" },
  { label: "Packaging", value: 2, swatch: "bg-jade-400" },
  { label: "Labor", value: 4.69, swatch: "bg-mint-300" },
] as const;

const OVERHEAD_PCT = 15;
const direct = costLines.reduce((sum, line) => sum + line.value, 0);
const overhead = (direct * OVERHEAD_PCT) / 100;
const baseCost = direct + overhead;

const taxModes: { value: TaxMode; label: string; hint: string }[] = [
  { value: "none", label: "No tax", hint: "Not yet BIR registered" },
  { value: "percentage_3", label: "3% tax", hint: "Non-VAT percentage tax" },
  { value: "vat_12", label: "12% VAT", hint: "VAT-inclusive price" },
];

const channels = [
  { name: "Direct", fee: 0 },
  { name: "GrabFood", fee: 30 },
  { name: "Shopee", fee: 12 },
  { name: "TikTok Shop", fee: 8 },
] as const;

// "PHP 25.13", not "₱25.13": none of the site's three fonts has a ₱ glyph, and the fallback looked out of place.
const peso = new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", currencyDisplay: "code" });
const pct = (n: number) => `${n.toFixed(1)}%`;

/** Engine step 7 to 8: price from a target margin, then the Philippine tax adjustment. */
function priceForMargin(cost: number, marginPct: number, taxMode: TaxMode) {
  const raw = cost / (1 - marginPct / 100);
  if (taxMode === "percentage_3") {
    const price = raw / 0.97;
    return { price, tax: price * 0.03 };
  }
  if (taxMode === "vat_12") {
    const price = raw * 1.12;
    return { price, tax: price - raw };
  }
  return { price: raw, tax: 0 };
}

export function CostingDemo() {
  const id = useId();
  const [margin, setMargin] = useState(40);
  const [taxMode, setTaxMode] = useState<TaxMode>("none");

  const { price, tax } = priceForMargin(baseCost, margin, taxMode);
  const profit = price - baseCost - tax;
  // Engine 1.1.0: margin is measured on the seller's own revenue (price minus tax).
  const marginNow = (profit / (price - tax)) * 100;
  // Engine 1.0.0 measured it on the gross price, which still holds the tax owed.
  const marginBefore = (profit / price) * 100;

  const segments = [
    { label: "Cost", value: baseCost, swatch: "bg-moss-700 dark:bg-mist-400" },
    { label: "Tax", value: tax, swatch: "bg-mist-300 dark:bg-moss-700" },
    { label: "Profit", value: profit, swatch: "bg-jade-500" },
  ];

  return (
    <div className="rounded-card border border-glass-line bg-glass p-1.5 shadow-soft">
      <div className="grid gap-10 rounded-core bg-surface/60 p-6 inset-shadow-edge sm:p-8 lg:grid-cols-12 lg:gap-12 lg:p-10">
        {/* Cost side: fixed for this sample product. */}
        <div className="lg:col-span-5">
          <h3 className="text-h3 font-semibold text-fg">One batch, per unit</h3>
          <p className="mt-2 text-small text-fg-muted">The sample product from Presyo&apos;s spec.</p>

          <div className="mt-6 flex h-3 overflow-hidden rounded-full" aria-hidden>
            {costLines.map((line) => (
              <span key={line.label} className={line.swatch} style={{ width: `${(line.value / baseCost) * 100}%` }} />
            ))}
            <span className="bg-line-strong" style={{ width: `${(overhead / baseCost) * 100}%` }} />
          </div>

          <dl className="mt-6 divide-y divide-line text-small">
            {costLines.map((line) => (
              <div key={line.label} className="flex items-center justify-between gap-4 py-2.5">
                <dt className="flex items-center gap-2.5 text-fg-muted">
                  <span aria-hidden className={cn("size-2.5 rounded-full", line.swatch)} />
                  {line.label}
                </dt>
                <dd className="font-mono text-fg">{peso.format(line.value)}</dd>
              </div>
            ))}
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="flex items-center gap-2.5 text-fg-muted">
                <span aria-hidden className="size-2.5 rounded-full bg-line-strong" />
                Overhead ({OVERHEAD_PCT}% of direct cost)
              </dt>
              <dd className="font-mono text-fg">{peso.format(overhead)}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 pt-3">
              <dt className="font-medium text-fg">True cost per unit</dt>
              <dd className="font-mono font-medium text-fg">{peso.format(baseCost)}</dd>
            </div>
          </dl>
        </div>

        {/* Price side: live. */}
        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <label htmlFor={`${id}-margin`} className="text-small font-medium text-fg">
              Target margin
            </label>
            <span className="font-mono text-small text-accent">{margin}%</span>
          </div>
          <input
            id={`${id}-margin`}
            type="range"
            min={10}
            max={70}
            step={1}
            value={margin}
            onChange={(e) => setMargin(Number(e.target.value))}
            aria-valuetext={`${margin}% margin, price ${peso.format(price)}`}
            className="mt-3 w-full cursor-pointer accent-accent"
          />

          <fieldset className="mt-6">
            <legend className="text-small font-medium text-fg">Tax mode</legend>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {taxModes.map((mode) => (
                <label
                  key={mode.value}
                  className={cn(
                    "cursor-pointer rounded-2xl border px-4 py-3 transition-colors duration-300 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent",
                    taxMode === mode.value
                      ? "border-accent bg-chip"
                      : "border-line hover:border-line-strong hover:bg-surface-hover",
                  )}
                >
                  <input
                    type="radio"
                    name={`${id}-tax`}
                    value={mode.value}
                    checked={taxMode === mode.value}
                    onChange={() => setTaxMode(mode.value)}
                    className="sr-only"
                  />
                  <span className="block text-small font-medium text-fg">{mode.label}</span>
                  <span className="block text-small text-fg-subtle">{mode.hint}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="mt-8 border-t border-line pt-6">
            <p className="text-small text-fg-muted">Suggested price</p>
            <p className="mt-1 font-display text-h1 font-semibold text-fg">{peso.format(price)}</p>

            <div className="mt-5 flex h-3 gap-0.5 overflow-hidden rounded-full" aria-hidden>
              {segments.map((s) =>
                s.value > 0 ? (
                  <span key={s.label} className={s.swatch} style={{ width: `${(s.value / price) * 100}%` }} />
                ) : null,
              )}
            </div>
            <dl className="mt-4 grid grid-cols-3 gap-4 text-small">
              {segments.map((s) => (
                <div key={s.label}>
                  <dt className="flex items-center gap-2 text-fg-muted">
                    <span aria-hidden className={cn("size-2.5 rounded-full", s.swatch)} />
                    {s.label}
                  </dt>
                  <dd className="mt-1 font-mono text-fg">{peso.format(s.value)}</dd>
                </div>
              ))}
            </dl>

            <p className="mt-5 text-small text-fg-muted" aria-live="polite">
              Margin on the seller&apos;s own revenue: <span className="font-mono text-fg">{pct(marginNow)}</span>
              {taxMode !== "none" && (
                <>
                  {" "}
                  Before engine 1.1.0, the same price read as{" "}
                  <span className="font-mono text-fg">{pct(marginBefore)}</span>.
                </>
              )}
            </p>
          </div>

          <div className="mt-8">
            <p className="text-small font-medium text-fg">Charge this on each channel to keep the same profit</p>
            <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {channels.map((c) => (
                <li key={c.name} className="rounded-2xl border border-line px-4 py-3">
                  <span className="block text-small font-medium text-fg">{c.name}</span>
                  <span className="block text-small text-fg-subtle">{c.fee > 0 ? `${c.fee}% fee` : "No fee"}</span>
                  <span className="mt-1 block font-mono text-small text-fg">
                    {peso.format(price / (1 - c.fee / 100))}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
