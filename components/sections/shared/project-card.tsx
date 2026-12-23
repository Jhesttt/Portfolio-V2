import { ArrowRight, ArrowUpRight, CloudSlash } from "@phosphor-icons/react/dist/ssr";
import Image from "next/image";
import { DirectionalLink } from "@/components/ui/directional-link";
import { IMAGE_QUALITY } from "@/lib/images";
import type { Project } from "@/lib/data/projects";
import { cn } from "@/lib/utils";

/** Visible stack chips per card. Extra items collapse into "+N" so every card has the same footprint. */
const MAX_TAGS = { default: 4, compact: 3 } as const;

const SIZES = {
  default: "(min-width: 1280px) 600px, (min-width: 1024px) 50vw, 100vw",
  compact: "(min-width: 1280px) 400px, (min-width: 768px) 33vw, 100vw",
} as const;

/**
 * Project card. Every card shares one image frame (the screenshots' native 1920:907 ratio), the same
 * padding and the same footer position (pushed to the bottom), so a grid of them lines up exactly.
 * The link is stretched over the whole card; hover only changes border, shadow and image scale.
 * A project with a case study stretches the case study link instead, and keeps the live site as a smaller
 * link layered above the stretched area (z-10), so visitors read how it was built before leaving the site.
 * `compact` is for 3-column grids: tighter padding and a smaller title. Summaries are never truncated.
 */
export function ProjectCard({
  project,
  priority = false,
  size = "default",
}: {
  project: Project;
  priority?: boolean;
  size?: "default" | "compact";
}) {
  const compact = size === "compact";
  const { title, label, summary, image, stack, links, offline, caseStudy } = project;
  const href = links.live ?? links.figma ?? links.github;
  const linkLabel = links.live ? "View live site" : links.figma ? "View on Figma" : "View on GitHub";
  const max = MAX_TAGS[size];
  const shown = stack.slice(0, max);
  const hidden = stack.length - shown.length;

  return (
    <article className="group relative flex h-full flex-col rounded-card border border-glass-line bg-glass p-1.5 shadow-soft transition-[border-color,box-shadow] duration-500 ease-settle hover:border-line-strong hover:shadow-lift">
      <div className="flex h-full flex-col overflow-hidden rounded-core bg-surface/60 inset-shadow-edge">
        <div className="relative aspect-[1920/907] overflow-hidden border-b border-line">
          <Image
            quality={IMAGE_QUALITY}
            src={image.src}
            alt={image.alt}
            fill
            priority={priority}
            sizes={SIZES[size]}
            className="object-cover object-top transition-transform duration-700 ease-settle group-hover:scale-[1.03]"
          />
        </div>

        <div className={cn("flex flex-1 flex-col", compact ? "p-5 sm:p-6" : "p-6 sm:p-7")}>
          <p className="text-small text-fg-subtle">{label}</p>
          <h3 className={cn("mt-1 font-display font-semibold text-fg", compact ? "text-h3" : "text-h3 sm:text-[1.5rem]")}>
            {title}
          </h3>
          <p className={cn("mt-3 text-small text-fg-muted", compact ? undefined : "sm:text-body")}>{summary}</p>

          <ul aria-label={`${title} stack`} className="mt-5 flex flex-wrap gap-2">
            {shown.map((item) => (
              <li key={item} className="rounded-full bg-chip px-3 py-1 text-small text-accent">
                {item}
              </li>
            ))}
            {hidden > 0 && (
              <li className="rounded-full border border-line px-3 py-1 text-small text-fg-muted">
                +{hidden}
                <span className="sr-only"> more: {stack.slice(max).join(", ")}</span>
              </li>
            )}
          </ul>

          {caseStudy && (
            <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-3 pt-6">
              <DirectionalLink
                href={caseStudy}
                data-cursor="Read"
                data-cursor-icon="arrow"
                className="inline-flex items-center gap-2 text-small font-medium text-accent after:absolute after:inset-0 after:rounded-card"
              >
                Read the case study
                <span className="sr-only">: {title}</span>
                <ArrowRight
                  weight="light"
                  size={16}
                  className="transition-transform duration-500 ease-inertia group-hover:translate-x-0.5"
                />
              </DirectionalLink>
              {links.live && (
                <a
                  href={links.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="View"
                  data-cursor-icon="arrow"
                  className="relative z-10 inline-flex items-center gap-2 text-small text-fg-muted transition-colors duration-300 hover:text-fg"
                >
                  {linkLabel}
                  <span className="sr-only">: {title}</span>
                  <ArrowUpRight weight="light" size={16} />
                </a>
              )}
            </div>
          )}

          {!caseStudy && href && (
            <div className="mt-auto pt-6">
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="View"
                data-cursor-icon="arrow"
                className="inline-flex items-center gap-2 text-small font-medium text-accent after:absolute after:inset-0 after:rounded-card"
              >
                {linkLabel}
                <span className="sr-only">: {title}</span>
                <ArrowUpRight
                  weight="light"
                  size={16}
                  className="transition-transform duration-500 ease-inertia group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </a>
            </div>
          )}

          {!href && offline && (
            <p className="mt-auto flex items-center gap-2 pt-6 text-small text-fg-subtle">
              <CloudSlash weight="light" size={16} aria-hidden />
              {offline}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
