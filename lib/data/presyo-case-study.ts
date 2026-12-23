/**
 * Presyo case study copy. Every claim here traces to the Presyo repo (C:\Users\USer\dev\presyo):
 * lib/costing/engine.ts comments, PH-MVP-Blueprint.md and the git history. Keep it that way:
 * no user counts, no revenue, no outage story (the owner asked to leave that out).
 */

export const caseStudyFacts = [
  { label: "Role", value: "Sole developer: product, design and engineering" },
  { label: "Started", value: "July 2026, outside of work" },
  { label: "Tests", value: "173 unit tests on the money math" },
  { label: "Market", value: "Filipino food and craft sellers" },
] as const;

export const problem = {
  title: "Most small sellers price by copying the stall next door.",
  paragraphs: [
    "Home bakers, ulam sellers and candle makers usually leave out packaging, their own labor, overhead, tax and the 8 to 30% cut that delivery and marketplace apps take. They stay busy and still sell at a loss. A spreadsheet can fix the price once, but it goes stale the first time flour gets more expensive.",
    "Presyo keeps the numbers current. Change the price of flour once and every product that uses it recomputes, and any product that slips under its target margin gets a warning card on the dashboard. The save itself ends with a toast that counts how many products fell below target.",
  ],
};

/**
 * How the build split between the owner and Claude Code. Sources: the owner's resume line ("Directed Claude
 * Code in VS Code, owning every technical decision and reviewing all code before release"), the Presyo
 * CLAUDE.md rules, PH-MVP-Blueprint.md (first commit, 2026-07-14) and commits that record real-device and
 * real-user test rounds and the production restore drill.
 */
export const aiWorkflow = {
  title: "I used an AI coding agent for speed and kept every judgment call.",
  description:
    "Presyo was built with an AI coding agent, so this is the split between what I owned and what it produced.",
  columns: [
    {
      title: "What I decided",
      body: "Scope, stack, data model and milestone order, written into a 645-line spec before the first line of app code. The project file holds Claude Code to that spec: one milestone at a time, the reason behind every change, and no floating-point numbers anywhere near money.",
    },
    {
      title: "What I delegated",
      body: "Claude Code wrote the implementation, one milestone at a time in VS Code: the costing engine and its tests, the database schema, the screens and the integrations. It also kept a running log of each change and the reason for it, which is where the bug stories above are recorded.",
    },
    {
      title: "How I checked it",
      body: "I reviewed every change before release, and the engine went in with its tests before any screen used it. The four bugs above were caught by a test, a user report, a real product's numbers and a page crash. After each deploy I tested on real browsers and phones, which caught layout bugs a desktop review missed, and the first real-user round raised 7 issues that were all fixed. I also ran a restore drill on the production database to prove the backups work.",
    },
  ],
};

export type BugStory = { title: string; foundBy: string; body: string };

export const bugStories: BugStory[] = [
  {
    title: "A 30% target that showed as 29.1%",
    foundBy: "Found by a user report",
    body: "Margin was divided by the sticker price, which still held the tax the seller owes. Under the 3% percentage tax every target came out 3% short, and under 12% VAT a 30% target read as 26.8%. I moved the denominator to the seller's own revenue, price minus tax, which made the price and margin formulas exact inverses without changing a single price. The engine went to version 1.1.0, and every saved cost snapshot records its engine version so older numbers still explain themselves.",
  },
  {
    title: "A margin warning that could never fire",
    foundBy: "Found by an end-to-end test",
    body: "The recompute step read margin from the function that sets the price from the target margin, so margin always came back equal to the target. Raising an ingredient price showed 30.0000% before and after, which would have quietly switched off the feature Presyo is built around. Margin now comes from the price the seller actually charges.",
  },
  {
    title: "\u201C30.0% margin, below your 30% target\u201D",
    foundBy: "Found on a real product priced at \u20B115.08",
    body: "The badge compared the exact margin, 29.97%, while every screen rounds margin to one decimal. The app was showing the same number as both meeting and missing the goal. It now rounds before comparing, so a margin that reads as on target is on target on every screen that shows the badge.",
  },
  {
    title: "The database client shipped to the browser",
    foundBy: "Found by a crash on the product page",
    body: "A pure math helper lived in a file that imported the Neon client, so a client component pulled the database driver into the browser bundle, where no connection string exists. Moving the helper into the costing engine fixed the crash and kept database code on the server.",
  },
];

export type Decision = { title: string; body: string };

export const decisions: Decision[] = [
  {
    title: "Manual Pro activation before a payment integration",
    body: "E-wallet and card checkout through PayMongo needs BIR registration first, so Pro is activated by hand for now. The Upgrade page's \u201CI want to go Pro\u201D and \u201CI've paid\u201D buttons email me, I switch the plan on from a small admin page, and a daily cron job returns expired plans to Free. The plan fields live on the business record, so a real payment integration can replace this without touching the rest of the app.",
  },
  {
    title: "No file uploads at all",
    body: "Product photos are emoji, and cost sheets are print-styled pages the browser saves as PDF. Without object storage there are no upload limits, signed URLs or file bugs to maintain.",
  },
  {
    title: "Recompute inside the request, with a queue-shaped API",
    body: "One joined query loads every affected product and the math runs in memory, so a price change recomputes before the toast appears. The function takes a list of product IDs and returns a summary, so moving it to a background job later changes none of its callers.",
  },
  {
    title: "Cost history is append-only from day one",
    body: "Every recompute inserts a new snapshot instead of editing the last one. History is cheap to write now and impossible to rebuild later, and both the price history chart and planned margin alerts depend on it.",
  },
];

export const production = [
  { name: "Next.js 16 and TypeScript", role: "App Router, mobile-first at 360px, installable as a PWA" },
  { name: "decimal.js", role: "20 significant digits, round half up, rounding only at display and save" },
  { name: "Better Auth", role: "Email and Google sign-in, email verification, password reset" },
  { name: "Drizzle on Neon Postgres", role: "Typed schema and versioned migrations" },
  { name: "Resend", role: "Verification and password reset emails, plus upgrade requests to me" },
  { name: "Sentry", role: "Error tracking on server and client" },
  { name: "PostHog", role: "Product analytics from the first release" },
  { name: "Vercel", role: "Hosting, plus a daily cron for plan expiry" },
] as const;
