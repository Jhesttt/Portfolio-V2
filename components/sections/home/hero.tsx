import { ArrowUpRight, DownloadSimple } from "@phosphor-icons/react/dist/ssr";
import type { CSSProperties } from "react";
import { Button } from "@/components/ui/button";
import { IntroItem } from "@/components/ui/intro";
import { experience } from "@/lib/data/experience";
import { profile } from "@/lib/data/profile";
import { allProjects } from "@/lib/data/projects";
import { links } from "@/lib/site";
import { HeroStage } from "./hero-stage";

/**
 * Editorial hero in three columns: the pitch on the left, the portrait standing in an arch at the centre, three
 * stats on the right, and a row of services along the bottom. The services row's top border is the floor the
 * portrait stands on; on scroll the portrait sinks behind it (see hero-stage.tsx), which hands the page over to
 * Featured Projects. Phones stack it all: pitch, portrait, stats, services.
 *
 * Spacing rule for page intros: no bottom padding, so the gap to the next section is that section's pt-section.
 */

const work = experience.find((e) => e.kind === "work")!;
const tickets = work.highlights.join(" ").match(/(\d+\+?)\s+Jira tickets/)?.[1] ?? "300+";

/** Whole years since starting web development. The page is static, so this updates at each deploy. */
const webDevYears = Math.floor((Date.now() - profile.webDevSince.getTime()) / (365.25 * 24 * 60 * 60 * 1000));

const stats = [
  { value: tickets, label: "Jira tickets resolved" },
  { value: String(allProjects.length), label: "Projects built" },
  { value: `${webDevYears}+`, label: "Years building for the web" },
];

const services = [
  { title: "Frontend development", text: "React and Next.js interfaces, typed end to end with TypeScript." },
  { title: "UI design", text: "Layouts and prototypes in Figma, so the build starts from a tested design." },
  { title: "Full-stack products", text: "Auth, Postgres and error monitoring, all running in Presyo." },
  { title: "Enterprise support", text: "eForms and portals for Fortune 500 clients on a legacy XML and jQuery stack." },
];

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="mx-auto w-full max-w-7xl px-4 pt-32 sm:px-6 lg:px-8 lg:pt-36">
      <div className="grid lg:grid-cols-[1.4fr_1fr_0.62fr] lg:items-center lg:gap-x-8">
        <div className="mb-12 lg:mb-0">
          <IntroItem index={0}>
            <p className="inline-flex rounded-full border border-line bg-surface/50 px-3.5 py-1 text-small font-medium text-accent">
              {profile.greeting}
            </p>
          </IntroItem>
          <IntroItem index={1}>
            <h1
              id="hero-title"
              className="mt-6 text-hero font-semibold text-fg lg:text-[clamp(2.75rem,0.4rem+3.3vw,3.5rem)]"
            >
              I&apos;m Jhestin, a <span className="whitespace-nowrap text-accent">Web Developer</span> with a
              designer&apos;s touch.
            </h1>
          </IntroItem>
          <IntroItem index={2}>
            <p className="mt-6 max-w-md text-body text-fg-muted sm:text-[1.0625rem]">{profile.pitch}</p>
          </IntroItem>
          <IntroItem index={3}>
            <div className="mt-10 flex flex-wrap gap-3">
              <Button href="/projects" icon={<ArrowUpRight weight="light" size={18} />}>
                View Projects
              </Button>
              <Button
                href={links.resume}
                download="Jhestin-Digap-Resume.pdf"
                variant="secondary"
                icon={<DownloadSimple weight="light" size={18} />}
              >
                Download Resume
              </Button>
            </div>
          </IntroItem>
        </div>

        <div className="lg:self-end">
          <HeroStage />
        </div>

        <dl className="grid grid-cols-3 gap-4 border-t border-line pt-6 lg:grid-cols-1 lg:gap-9 lg:border-t-0 lg:pt-0 lg:text-right">
          {stats.map((stat, i) => (
            // The intro class goes straight on the group: a dl may only hold dt/dd groups, not extra wrappers.
            // The number shows first, but the label stays first in the source, as dt must precede dd.
            <div key={stat.label} className="intro-item flex flex-col" style={{ "--i": 4 + i } as CSSProperties}>
              <dt className="order-2 mt-1 text-small text-fg-muted">{stat.label}</dt>
              <dd className="order-1 font-display text-h2 font-semibold text-fg">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <ul className="mt-10 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-line pt-8 lg:mt-0 lg:grid-cols-4 lg:gap-x-8">
        {services.map((service, i) => (
          <li key={service.title} className="intro-item" style={{ "--i": 7 + i } as CSSProperties}>
            <p className="font-display text-[1.0625rem] font-semibold text-fg">{service.title}</p>
            <p className="mt-1.5 max-w-[34ch] text-small text-fg-muted">{service.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
