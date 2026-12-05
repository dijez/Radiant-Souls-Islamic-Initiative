import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CalendarClock, ShieldAlert } from "lucide-react";
import { PROGRAMMES } from "@/data/rsii";
import { EditorialImage } from "@/components/EditorialImage";
import { StatusBadge } from "@/components/StatusBadge";

export function generateStaticParams() {
  return PROGRAMMES.map((programme) => ({ slug: programme.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const programme = PROGRAMMES.find((item) => item.slug === slug);
  if (!programme) return { title: "Programme Not Found" };
  return {
    title: programme.title,
    description: programme.summary,
  };
}

export default async function ProgrammeDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const programme = PROGRAMMES.find((item) => item.slug === slug);

  if (!programme) {
    notFound();
  }

  const isPlanned = programme.status === "Planned";
  const isYouth = programme.pillarId === "youth-development";

  return (
    <>
      <section className="bg-ivory py-12 sm:py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/initiatives"
            className="inline-flex items-center gap-2 text-sm font-bold text-burgundy hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Our Initiatives</span>
          </Link>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-navy">
              {programme.pillarLabel}
            </span>
            <StatusBadge status={programme.status} showTooltipText />
          </div>

          <h1 className="mt-3 font-serif text-4xl font-semibold text-burgundy sm:text-5xl">
            {programme.title}
          </h1>

          <p className="mt-4 flex items-center gap-2 text-sm font-bold text-muted">
            <CalendarClock className="h-4 w-4 text-burgundy" aria-hidden="true" />
            <span>{programme.scheduleOrFormat}</span>
          </p>

          <div className="mt-8">
            <EditorialImage
              src={programme.image}
              alt={programme.imageAlt}
              aspectClass="aspect-[16/9]"
              preload
              sizes="(max-width: 1024px) 100vw, 960px"
            />
          </div>

          <div className="mt-10 grid gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-burgundy">
                  Overview
                </h2>
                <p className="mt-3 text-base leading-relaxed text-ink/90">
                  {programme.description}
                </p>
              </div>

              {programme.smallerActivities &&
                programme.smallerActivities.length > 0 && (
                  <div className="rounded-2xl border border-gold/45 bg-ivory-soft p-6">
                    <h2 className="font-serif text-2xl font-semibold text-burgundy">
                      Associated Activities
                    </h2>
                    <div className="mt-4 space-y-4">
                      {programme.smallerActivities.map((act) => (
                        <div
                          key={act.title}
                          className="border-b border-gold/25 pb-4 last:border-b-0 last:pb-0"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="font-serif text-xl font-semibold text-burgundy">
                              {act.title}
                            </h3>
                            <StatusBadge status={act.status} />
                          </div>
                          <p className="mt-1.5 text-sm leading-relaxed text-ink/85">
                            {act.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              {isYouth && (
                <div className="flex items-start gap-3 rounded-2xl border border-navy/25 bg-navy/5 p-5 text-sm leading-relaxed text-navy">
                  <ShieldAlert
                    className="mt-0.5 h-5 w-5 shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-bold">Safeguarding &amp; Minor Consent</p>
                    <p className="mt-1">
                      Any future registration involving participants under 18
                      will require verified parental or guardian consent and
                      appropriate safeguarding arrangements prior to
                      participation.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Participation Actions Box */}
            <aside className="lg:col-span-5">
              <div className="rounded-2xl border border-gold/50 bg-ivory-soft p-6 shadow-sm sm:p-8">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-navy">
                  Participation &amp; Support
                </p>
                <h2 className="mt-2 font-serif text-2xl font-semibold text-burgundy">
                  {isPlanned ? "Programme in Planning" : "Take Part or Support"}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-ink/85">
                  {programme.participationNote}
                </p>

                <div className="mt-6 space-y-3">
                  {isPlanned ? (
                    <Link
                      href={`/contact?category=Programme+Enquiries&subject=${encodeURIComponent(
                        `Express Interest: ${programme.title}`
                      )}`}
                      className="flex w-full items-center justify-center gap-2 rounded-full bg-burgundy px-6 py-3 text-sm font-bold text-ivory transition-colors hover:bg-burgundy-dark"
                    >
                      <span>Express Interest</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  ) : (
                    <Link
                      href={`/contact?category=Programme+Enquiries&subject=${encodeURIComponent(
                        `Enquiry: ${programme.title}`
                      )}`}
                      className="flex w-full items-center justify-center gap-2 rounded-full bg-burgundy px-6 py-3 text-sm font-bold text-ivory transition-colors hover:bg-burgundy-dark"
                    >
                      <span>Contact RSII About Participation</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  )}

                  {programme.supportAvailable && (
                    <Link
                      href={`/donate?project=${programme.slug}`}
                      className="flex w-full items-center justify-center gap-2 rounded-full border border-burgundy/40 bg-ivory px-6 py-3 text-sm font-bold text-burgundy transition-colors hover:border-burgundy hover:bg-burgundy/5"
                    >
                      <span>Support This Initiative</span>
                    </Link>
                  )}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}

