import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { PageTransition } from "@/components/layout/page-transition";
import { CostingDemo } from "@/components/sections/projects/presyo/costing-demo";
import { PageIntro } from "@/components/sections/shared/page-intro";
import { Button } from "@/components/ui/button";
import { GlassCard } from "@/components/ui/glass-card";
import { IntroItem } from "@/components/ui/intro";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { aiWorkflow, bugStories, caseStudyFacts, decisions, problem, production } from "@/lib/data/presyo-case-study";
import { presyo } from "@/lib/data/projects";
import { IMAGE_QUALITY } from "@/lib/images";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Presyo case study",
  description:
    "How Jhestin Digap built Presyo, a costing app for Filipino sellers: a decimal-safe pricing engine with Philippine tax modes, the bugs its tests caught, and the scope cuts that kept it shippable.",
  path: "/projects/presyo",
});

const container = "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8";

export default function PresyoCaseStudyPage() {
  const { image, links } = presyo;
  return (
    <PageTransition>
      <PageIntro
        id="presyo-title"
        label="Case study"
        title="Presyo tells small sellers what to charge, to the centavo."
        actions={
          <>
            {links.live && (
              <Button href={links.live} external icon={<ArrowUpRight weight="light" size={18} />}>
                Visit presyoph.com
              </Button>
            )}
            <Button href="/projects" variant="secondary">
              All projects
            </Button>
          </>
        }
      >
        A costing app I designed, built and run. Sellers enter what they pay for ingredients and packaging, and Presyo works out the true cost per unit, a price that hits their target
        margin, and what to charge on GrabFood, Shopee and TikTok Shop.
      </PageIntro>

      <section aria-label="Project overview" className={`${container} pt-section`}>
        <IntroItem index={4}>
          <GlassCard coreClassName="overflow-hidden">
            <div className="relative aspect-[1920/907] border-b border-line">
              <Image
                quality={IMAGE_QUALITY}
                src={image.src}
                alt={image.alt}
                fill
                priority
                sizes="(min-width: 1280px) 1200px, 100vw"
                className="object-cover"
              />
            </div>
            <dl className="grid gap-6 p-6 sm:grid-cols-2 sm:p-8 lg:grid-cols-4">
              {caseStudyFacts.map((fact) => (
                <div key={fact.label}>
                  <dt className="text-small text-fg-subtle">{fact.label}</dt>
                  <dd className="mt-1 text-fg">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </GlassCard>
        </IntroItem>
      </section>

      <section aria-labelledby="problem" className={`${container} pt-section`}>
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
          <Reveal className="lg:col-span-5">
            <h2 id="problem" className="text-h2 font-semibold text-fg">
              {problem.title}
            </h2>
          </Reveal>
          <Reveal className="space-y-5 text-fg-muted lg:col-span-7">
            {problem.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="engine" className={`${container} pt-section`}>
        <SectionHeading
          id="engine"
          title="Every peso of cost is counted before the price."
          description="Drag the margin or switch the tax mode. These are the formulas Presyo runs, applied to the sample product from its spec."
        />
        <Reveal className="mt-12">
          <CostingDemo />
        </Reveal>
        <p className="mt-4 text-small text-fg-subtle">
          This demo uses plain JavaScript numbers and rounds for display. Presyo runs the same steps in decimal.js
          and rounds only when it shows or saves a value.
        </p>
      </section>

      <section aria-labelledby="bugs" className={`${container} pt-section`}>
        <SectionHeading
          id="bugs"
          title="Four bugs in the money math, and how each one surfaced."
          description="Pricing bugs cost a seller real money, so I built the costing engine and its tests before the screens that use it."
        />
        <Stagger className="mt-12 grid gap-4 md:grid-cols-2">
          {bugStories.map((bug) => (
            <StaggerItem key={bug.title}>
              <GlassCard as="article" className="h-full" coreClassName="p-6 sm:p-8">
                <p className="text-small text-accent">{bug.foundBy}</p>
                <h3 className="mt-2 text-h3 font-semibold text-fg">{bug.title}</h3>
                <p className="mt-4 text-small text-fg-muted">{bug.body}</p>
              </GlassCard>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <section aria-labelledby="ai-workflow" className={`${container} pt-section`}>
        <SectionHeading id="ai-workflow" title={aiWorkflow.title} description={aiWorkflow.description} />
        <Stagger className="mt-12 grid gap-4 lg:grid-cols-3">
          {aiWorkflow.columns.map((col) => (
            <StaggerItem key={col.title}>
              <GlassCard as="article" className="h-full" coreClassName="p-6 sm:p-8">
                <h3 className="text-h3 font-semibold text-fg">{col.title}</h3>
                <p className="mt-4 text-small text-fg-muted">{col.body}</p>
              </GlassCard>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <section aria-labelledby="decisions" className={`${container} pt-section`}>
        <SectionHeading
          id="decisions"
          title="Scope cuts that kept a solo build shipping."
          description="Each one removes weeks of work now and leaves a clean path to the full version later."
        />
        <Stagger className="mt-12 grid gap-x-12 gap-y-10 md:grid-cols-2">
          {decisions.map((d) => (
            <StaggerItem key={d.title} className="border-t border-line pt-6">
              <h3 className="text-h3 font-semibold text-fg">{d.title}</h3>
              <p className="mt-3 text-small text-fg-muted">{d.body}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <section aria-labelledby="production" className={`${container} pt-section`}>
        <SectionHeading
          id="production"
          title="Built on a stack a solo developer can run."
          description="Managed services for auth, data, email and monitoring, so the time goes into the costing engine."
        />
        <Reveal className="mt-12">
          <GlassCard coreClassName="p-2 sm:p-3">
            <dl className="grid sm:grid-cols-2">
              {production.map((item) => (
                <div key={item.name} className="rounded-2xl px-4 py-4 sm:px-5">
                  <dt className="font-medium text-fg">{item.name}</dt>
                  <dd className="mt-1 text-small text-fg-muted">{item.role}</dd>
                </div>
              ))}
            </dl>
          </GlassCard>
        </Reveal>
        <Reveal className="mt-10 flex flex-wrap gap-3">
          {links.live && (
            <Button href={links.live} external icon={<ArrowUpRight weight="light" size={18} />}>
              Try Presyo
            </Button>
          )}
          <Button href="/projects" variant="secondary">
            Back to projects
          </Button>
        </Reveal>
      </section>
    </PageTransition>
  );
}
