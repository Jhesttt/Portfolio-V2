/**
 * Professional history. Rival highlights were updated with the owner on 2026-12-21 from their own ticket history
 * (300+ tickets is the owner's figure; the hero stat reads it from the first highlight). Other entries mirror CLAUDE.md 5.2.
 * Role, organization and period are separate fields so the UI never needs a dash as a separator.
 */

export type Experience = {
  id: string;
  kind: "work" | "education";
  title: string;
  org: string;
  period: { start: string; end: string };
  highlights: string[];
};

export const experience: Experience[] = [
  {
    id: "rival",
    kind: "work",
    title: "Technical Solutions Engineer",
    org: "Rival (formerly SilkRoad Technology)",
    period: { start: "Oct 2025", end: "Present" },
    highlights: [
      "Resolved 300+ Jira tickets for 53 enterprise customers, including Fortune 500 companies: eForms, portals and PDF letters on the legacy ePrise system (XML, jQuery, Bootstrap).",
      "83% of builds reached production with no defect found by the client.",
      "Built employment contracts and forms for 20+ countries across Europe, the Middle East and Asia-Pacific.",
      "Fixed CJK and Indic text rendering in generated PDF contracts, from spacing to page breaks and bold glyphs, and shared the fixes with the team.",
      "Added an AI spec review to the team's form-building tool. It checks Word specs against the live site and drafts one clarification note before the build, and found logic gaps in 4 of its first 5 specs.",
      "Showed the engineering team how I use AI to speed up form builds.",
    ],
  },
  {
    id: "ap-global",
    kind: "work",
    title: "Full-Stack Web Developer (OJT)",
    org: "AP Global IT Solutions Inc.",
    period: { start: "Jun", end: "Jul 2024" },
    highlights: ["240+ hours of on-the-job training.", "Built reusable React components.", "Worked within team Git workflows."],
  },
  {
    id: "urs",
    kind: "education",
    title: "BS Computer Engineering",
    org: "University of Rizal System, Antipolo",
    period: { start: "2021", end: "2025" },
    highlights: [],
  },
];

export function formatPeriod({ start, end }: Experience["period"]) {
  return `${start} - ${end}`;
}
