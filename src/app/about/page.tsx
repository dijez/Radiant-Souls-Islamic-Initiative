import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  HeartHandshake,
  Scale,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { MOOD_BOARD_VALUES, RSII_ORG } from "@/data/rsii";
import { EditorialImage } from "@/components/EditorialImage";
import { SectionHeading } from "@/components/SectionHeading";
import { PendingNoticeBadge } from "@/components/StatusBadge";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about Radiant Souls Islamic Initiative (RSII), our vision, mission, values, and commitment to governance and transparency.",
};

function ValueIcon({ iconKey }: { iconKey: (typeof MOOD_BOARD_VALUES)[number]["iconKey"] }) {
  const cls = "h-5 w-5 text-burgundy";
  switch (iconKey) {
    case "sincerity":
      return <Sparkles className={cls} aria-hidden="true" />;
    case "trust":
      return <ShieldCheck className={cls} aria-hidden="true" />;
    case "compassion":
      return <HeartHandshake className={cls} aria-hidden="true" />;
    case "service":
      return <BookOpen className={cls} aria-hidden="true" />;
    case "excellence":
      return <Award className={cls} aria-hidden="true" />;
    case "community":
      return <Users className={cls} aria-hidden="true" />;
  }
}

export default function AboutPage() {
  const governanceCards = [
    {
      title: "Organisational Structure",
      description:
        "Clear division of responsibilities supporting education, youth development, community projects, and administration.",
    },
    {
      title: "Leadership & Oversight",
      description:
        "Guided by RSII's governing body and Executive Council in alignment with the organisation's Constitution.",
    },
    {
      title: "Financial Accountability",
      description:
        "Structured recordkeeping separating general contributions, project-restricted funds, and approved expenditures.",
    },
    {
      title: "Commitment to Integrity",
      description:
        "Honest communication, safeguarding in youth participation, and review of religious content prior to publication.",
    },
  ];

  return (
    <>
      {/* 1. PAGE INTRODUCTION (Editorial split layout) */}
      <section className="bg-ivory py-14 sm:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-burgundy/80">
              {RSII_ORG.motto}
            </p>
            <h1 className="mt-2 font-serif text-4xl font-semibold text-burgundy sm:text-5xl">
              About Radiant Souls.
            </h1>
            <div className="mt-4 h-0.5 w-16 bg-gold" aria-hidden="true" />
            <p className="mt-5 text-base leading-relaxed text-ink/85 sm:text-lg">
              Radiant Souls Islamic Initiative (RSII) is a non-profit,
              non-political organisation dedicated to nurturing people through
              Islamic knowledge, personal development, and practical service to
              communities.
            </p>
            <p className="mt-4 font-serif text-xl italic text-burgundy">
              {RSII_ORG.statement}
            </p>
          </div>
          <div className="lg:col-span-6">
            <EditorialImage
              src="/images/hero-community.jpg"
              alt="Illustrative artwork representing the Radiant Souls community across generations"
              aspectClass="aspect-[4/3]"
              preload
            />
          </div>
        </div>
      </section>

      {/* 2. WHO WE ARE */}
      <section className="border-t border-gold/30 bg-ivory-soft py-16 sm:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-navy">
              Organisational Profile
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-burgundy sm:text-4xl">
              {RSII_ORG.whoWeAreHeading}
            </h2>
            <div className="mt-4 h-0.5 w-14 bg-gold" aria-hidden="true" />
            <p className="mt-5 text-base leading-relaxed text-ink/85">
              {RSII_ORG.whoWeAreCopy}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              {RSII_ORG.cacNote}
            </p>
            <div className="mt-6">
              <Link
                href="#our-story"
                className="inline-flex items-center gap-2 text-sm font-bold text-burgundy underline decoration-gold decoration-2 underline-offset-4"
              >
                <span>Go to Our Story</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
          <div className="lg:col-span-6">
            <EditorialImage
              src="/images/pillar-education.jpg"
              alt="Illustrative artwork representing Islamic learning and thoughtful dialogue"
              aspectClass="aspect-[4/3]"
            />
          </div>
        </div>
      </section>

      {/* 3. VISION & MISSION (Two separate coloured panels: Deep Burgundy & Midnight Navy) */}
      <section aria-label="Vision and Mission" className="bg-ivory py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-2">
            {/* Vision — Deep Burgundy */}
            <div className="dark-surface flex flex-col justify-between rounded-2xl bg-burgundy p-8 text-ivory shadow-md sm:p-10">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-gold">
                  Our Vision
                </p>
                <div className="mt-3 h-0.5 w-12 bg-gold" aria-hidden="true" />
                <blockquote className="mt-6 font-serif text-2xl font-medium leading-relaxed text-ivory sm:text-[1.7rem]">
                  “{RSII_ORG.visionExact}”
                </blockquote>
              </div>
              <p className="mt-8 text-xs uppercase tracking-[0.18em] text-gold/90">
                {RSII_ORG.motto}
              </p>
            </div>

            {/* Mission — Midnight Navy */}
            <div className="dark-surface flex flex-col justify-between rounded-2xl bg-navy p-8 text-ivory shadow-md sm:p-10">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-gold">
                  Our Mission
                </p>
                <div className="mt-3 h-0.5 w-12 bg-gold" aria-hidden="true" />
                <ul className="mt-6 space-y-4">
                  {RSII_ORG.missionPointsExact.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-3 text-base leading-relaxed text-ivory/95 sm:text-lg"
                    >
                      <span
                        className="mt-2 h-2 w-2 shrink-0 rounded-full bg-gold"
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <p className="mt-8 text-xs text-ivory/75">
                Guided by faith-rooted education, youth mentorship, and service.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. OUR VALUES (6 equal cards in 3-col desktop grid + transparent Founder confirmation note) */}
      <section
        aria-labelledby="values-heading"
        className="border-t border-gold/30 bg-ivory-soft py-16 sm:py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              eyebrow="Guiding Principles"
              title="Our Values"
              description="Values guiding RSII's culture, learning spaces, and service to communities."
            />
            <PendingNoticeBadge label="Final List Awaiting Founder Confirmation" />
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {MOOD_BOARD_VALUES.map((val) => (
              <div
                key={val.english}
                className="rounded-2xl border border-gold/45 bg-ivory p-6 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-burgundy/10">
                    <ValueIcon iconKey={val.iconKey} />
                  </span>
                  <span
                    lang="ar"
                    dir="rtl"
                    className="font-serif text-2xl font-semibold text-navy"
                  >
                    {val.arabic}
                  </span>
                </div>
                <h3 className="mt-5 font-serif text-2xl font-semibold text-burgundy">
                  {val.english}{" "}
                  <span className="text-lg font-normal italic text-muted">
                    — {val.transliteration}
                  </span>
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-ink/85">
                  {val.summary}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8 rounded-xl border border-navy/25 bg-navy/5 p-5 text-sm leading-relaxed text-navy">
            <strong>Pending Founder Reconciliation:</strong> The cards above
            reflect the six values from the approved visual mood board (
            <em>
              Ikhlāṣ, Amānah, Raḥmah, ‘Ibādah, Iḥsān, Ummah
            </em>
            ). RSII&apos;s strategic plan also references five core values (
            <em>Ikhlāṣ, Amānah, Iḥsān, Raḥmah, Shūrā</em>). Final confirmation
            of the official published list rests with the Founder prior to
            public launch.
          </div>
        </div>
      </section>

      {/* 5. OUR STORY (Image ABOVE heading & text; honest awaiting Founder narrative) */}
      <section id="our-story" className="bg-ivory py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <EditorialImage
            src="/images/pillar-humanitarian.jpg"
            alt="Illustrative community artwork representing service and care"
            aspectClass="aspect-[16/9]"
          />

          <div className="mt-10 text-center sm:text-left">
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-burgundy/80">
                Our Story
              </p>
              <PendingNoticeBadge label="Founder Story Pending" />
            </div>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-burgundy sm:text-4xl">
              “Every meaningful journey has a beginning.”
            </h2>
            <div className="mt-4 h-0.5 w-16 bg-gold" aria-hidden="true" />
            <div className="mt-6 space-y-4 text-base leading-relaxed text-ink/85">
              <p>
                Radiant Souls Islamic Initiative (RSII) was established as a
                non-profit, non-political effort centred on Islamic education,
                youth development, and practical community service.
              </p>
              <p className="rounded-xl border border-gold/50 bg-ivory-soft p-5 text-sm text-muted">
                <strong>Editorial Note:</strong> The official founding narrative
                and historical milestones of RSII are to be provided directly by
                the Founder. No unverified founding details or dates are
                included here.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. GOVERNANCE PREVIEW (2x2 grid, no individual leadership names) */}
      <section
        aria-labelledby="governance-preview-heading"
        className="border-t border-gold/30 bg-ivory-soft py-16 sm:py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              eyebrow="Stewardship & Oversight"
              title="Governance"
              description="RSII's accountability framework is grounded in its Constitution and shared leadership oversight."
            />
            <Link
              href="/governance"
              className="inline-flex items-center gap-2 text-sm font-bold text-burgundy underline decoration-gold decoration-2 underline-offset-4"
            >
              <span>Read Full Governance Page</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            {governanceCards.map((item) => (
              <div
                key={item.title}
                className="flex items-start gap-4 rounded-2xl border border-gold/45 bg-ivory p-6 shadow-sm"
              >
                <span className="mt-1 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-navy/10 text-navy">
                  <Scale className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-serif text-2xl font-semibold text-burgundy">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink/85">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. CLOSING CTA (Burgundy panel) */}
      <section className="dark-surface bg-burgundy py-16 text-ivory sm:py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="font-serif text-3xl font-semibold text-ivory sm:text-4xl">
            Be Part of the Journey.
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-ivory/85">
            Explore RSII&apos;s active and planned initiatives or discover how
            you can contribute to nurturing faith, growth, and community care.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/initiatives"
              className="inline-flex items-center gap-2 rounded-full bg-gold px-7 py-3 text-sm font-bold text-burgundy-dark transition-colors hover:bg-ivory"
            >
              <span>Explore Our Initiatives</span>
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

