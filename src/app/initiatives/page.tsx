import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CalendarClock } from "lucide-react";
import { PILLARS, PROGRAMMES } from "@/data/rsii";
import { EditorialImage } from "@/components/EditorialImage";
import { StatusBadge } from "@/components/StatusBadge";

export const metadata: Metadata = {
  title: "Our Initiatives",
  description:
    "Explore Radiant Souls Islamic Initiative (RSII) programmes across Islamic education, youth development, and humanitarian & community development.",
};

export default function InitiativesPage() {
  return (
    <>
      {/* 1. INTRODUCTION */}
      <section className="bg-ivory py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-burgundy/80">
              Our Initiatives
            </p>
            <h1 className="mt-2 font-serif text-4xl font-semibold text-burgundy sm:text-5xl">
              Turning Purpose into Action.
            </h1>
            <div className="mt-4 h-0.5 w-16 bg-gold" aria-hidden="true" />
            <p className="mt-5 text-base leading-relaxed text-ink/85 sm:text-lg">
              RSII translates its mission into structured educational,
              youth-focused, and humanitarian activities. Each initiative below
              clearly reflects its verified current status — whether active,
              upcoming, or in planning.
            </p>
          </div>

          <div className="mt-10">
            <EditorialImage
              src="/images/hero-community.jpg"
              alt="Illustrative community gathering representing RSII programmes across generations"
              aspectClass="aspect-[21/9]"
              preload
              sizes="100vw"
            />
          </div>

          {/* Status Legend */}
          <div className="mt-8 flex flex-wrap items-center gap-4 rounded-2xl border border-gold/40 bg-ivory-soft p-5">
            <span className="text-xs font-bold uppercase tracking-wider text-muted">
              Status Key:
            </span>
            <StatusBadge status="Active" showTooltipText />
            <StatusBadge status="Upcoming" showTooltipText />
            <StatusBadge status="Planned" showTooltipText />
          </div>
        </div>
      </section>

      {/* 2. LARGE EDITORIAL INITIATIVE SECTIONS */}
      <div className="divide-y divide-gold/30 border-t border-gold/30">
        {PILLARS.map((pillar, idx) => {
          const mainProgramme = PROGRAMMES.find(
            (p) => p.pillarId === pillar.id
          );
          if (!mainProgramme) return null;

          const isEven = idx % 2 === 1;

          return (
            <section
              key={pillar.id}
              id={pillar.id}
              aria-labelledby={`heading-${pillar.id}`}
              className={`py-16 sm:py-20 ${isEven ? "bg-ivory" : "bg-ivory-soft"}`}
            >
              <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
                  <div
                    className={`lg:col-span-5 ${
                      isEven ? "lg:order-2" : "lg:order-1"
                    }`}
                  >
                    <EditorialImage
                      src={mainProgramme.image}
                      alt={mainProgramme.imageAlt}
                      aspectClass="aspect-[4/3]"
                    />
                  </div>

                  <div
                    className={`lg:col-span-7 ${
                      isEven ? "lg:order-1" : "lg:order-2"
                    }`}
                  >
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-navy">
                      Initiative {idx + 1} — {pillar.title}
                    </p>
                    <h2
                      id={`heading-${pillar.id}`}
                      className="mt-2 font-serif text-3xl font-semibold text-burgundy sm:text-4xl"
                    >
                      {pillar.title}
                    </h2>
                    <div className="mt-4 h-0.5 w-14 bg-gold" aria-hidden="true" />
                    <p className="mt-4 text-base leading-relaxed text-ink/85">
                      {pillar.description}
                    </p>

                    {/* Main Programme block */}
                    <div className="mt-8 rounded-2xl border border-gold/50 bg-ivory p-6 shadow-sm">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs font-bold uppercase tracking-wider text-muted">
                          Main Programme
                        </span>
                        <StatusBadge status={mainProgramme.status} />
                      </div>
                      <h3 className="mt-3 font-serif text-2xl font-semibold text-burgundy">
                        {mainProgramme.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-ink/85">
                        {mainProgramme.description}
                      </p>
                      <p className="mt-3 flex items-center gap-2 text-xs font-bold text-navy">
                        <CalendarClock className="h-4 w-4" aria-hidden="true" />
                        <span>{mainProgramme.scheduleOrFormat}</span>
                      </p>
                      <div className="mt-5 flex flex-wrap items-center gap-4">
                        <Link
                          href={`/initiatives/${mainProgramme.slug}`}
                          className="inline-flex items-center gap-2 rounded-full bg-burgundy px-5 py-2.5 text-sm font-bold text-ivory transition-colors hover:bg-burgundy-dark"
                        >
                          <span>View Programme Page</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                        {mainProgramme.status === "Planned" ? (
                          <Link
                            href={`/contact?category=Programme+Enquiries&subject=${encodeURIComponent(
                              `Express Interest: ${mainProgramme.title}`
                            )}`}
                            className="inline-flex items-center gap-1.5 text-sm font-bold text-burgundy underline decoration-gold decoration-2 underline-offset-4"
                          >
                            <span>Express Interest</span>
                          </Link>
                        ) : (
                          <Link
                            href={`/donate?project=${mainProgramme.slug}`}
                            className="inline-flex items-center gap-1.5 text-sm font-bold text-burgundy underline decoration-gold decoration-2 underline-offset-4"
                          >
                            <span>Support This Initiative</span>
                          </Link>
                        )}
                      </div>
                    </div>

                    {/* Smaller activities grouped under parent initiative */}
                    {mainProgramme.smallerActivities &&
                      mainProgramme.smallerActivities.length > 0 && (
                        <div className="mt-6 space-y-3">
                          <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted">
                            Related Activities Under {pillar.title}
                          </p>
                          <div className="grid gap-4 sm:grid-cols-2">
                            {mainProgramme.smallerActivities.map((activity) => (
                              <div
                                key={activity.title}
                                className="rounded-xl border border-gold/40 bg-ivory p-4"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <h4 className="font-serif text-lg font-semibold text-burgundy">
                                    {activity.title}
                                  </h4>
                                  <StatusBadge status={activity.status} />
                                </div>
                                <p className="mt-2 text-xs leading-relaxed text-ink/85">
                                  {activity.description}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                  </div>
                </div>
              </div>
            </section>
          );
        })}
      </div>

      {/* 3. CLOSING CTA (Full-width burgundy section) */}
      <section className="dark-surface bg-burgundy py-16 text-ivory sm:py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="font-serif text-3xl font-semibold text-ivory sm:text-4xl">
            Your Support Makes a Difference.
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-ivory/85">
            Whether by supporting a specific project, joining a learning
            session, or volunteering your skills, you help strengthen community
            service rooted in sincerity and accountability.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/donate"
              className="inline-flex items-center gap-2 rounded-full bg-gold px-7 py-3 text-sm font-bold text-burgundy-dark transition-colors hover:bg-ivory"
            >
              <span>Donate to RSII</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/get-involved"
              className="inline-flex items-center gap-2 rounded-full border border-gold/60 px-7 py-3 text-sm font-bold text-ivory transition-colors hover:bg-ivory/10"
            >
              <span>Get Involved</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

