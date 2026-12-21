import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { RSII_ORG } from "@/data/rsii";
import { EditorialImage } from "@/components/EditorialImage";
import {
  JoinProgrammeIllustration,
  PartnerIllustration,
  SupportIllustration,
  VolunteerIllustration,
} from "@/components/GetInvolvedIllustrations";
import { SectionHeading } from "@/components/SectionHeading";
import { SeedlingMotif } from "@/components/SeedlingMotif";
import { HeroMotion } from "@/components/motion/HeroMotion";
import { RevealGroup } from "@/components/motion/RevealGroup";

export default function HomePage() {


  const getInvolvedCards = [
    {
      title: "Join a Programme",
      description:
        "Take part in active Islamic learning sessions or express interest in upcoming youth initiatives.",
      href: "/get-involved#join-programme",
      bgClass: "bg-ivory-soft",
      illustration: <JoinProgrammeIllustration />,
    },
    {
      title: "Volunteer",
      description:
        "Contribute your time, care, and skills across coordination, communications, programmes, or community projects.",
      href: "/get-involved#volunteer",
      bgClass: "bg-[#F6EFE8]",
      illustration: <VolunteerIllustration />,
    },
    {
      title: "Partner with RSII",
      description:
        "Explore meaningful collaborations with institutions, schools, NGOs, businesses, and community allies.",
      href: "/get-involved#partner",
      bgClass: "bg-[#EFEAEF]",
      illustration: <PartnerIllustration />,
    },
    {
      title: "Support an Initiative",
      description:
        "Help strengthen community projects serving neighbours with dignity, care, and accountability.",
      href: "/get-involved#support",
      bgClass: "bg-[#EAEFF2]",
      illustration: <SupportIllustration />,
    },
  ];

  return (
    <>
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-ivory py-14 sm:py-20 lg:py-24">
        <HeroMotion className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="relative lg:col-span-6">
            <div data-hero-item className="mb-4 inline-flex items-center gap-3">
              <SeedlingMotif className="h-11 w-11 shrink-0" />
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-burgundy/80">
                {RSII_ORG.motto}
              </span>
            </div>

            <h1
              data-hero-item
              className="font-serif text-4xl font-semibold leading-[1.12] text-burgundy sm:text-5xl lg:text-[3.35rem]"
            >
              {RSII_ORG.heroHeading}
            </h1>

            <p
              data-hero-item
              className="mt-6 max-w-xl text-base leading-relaxed text-ink/85 sm:text-lg"
            >
              {RSII_ORG.heroSupport}
            </p>

            <div
              data-hero-item
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-full bg-burgundy px-6 py-3 text-sm font-bold tracking-wide text-ivory shadow-sm transition-colors hover:bg-burgundy-dark"
              >
                <span>Discover RSII</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/initiatives"
                className="inline-flex items-center gap-2 rounded-full border border-burgundy/40 bg-ivory-soft px-6 py-3 text-sm font-bold tracking-wide text-burgundy transition-colors hover:border-burgundy hover:bg-burgundy/5"
              >
                <span>Explore Our Initiatives</span>
              </Link>
            </div>

            <p
              data-hero-item
              className="mt-8 font-script text-2xl text-burgundy/85"
            >
              {RSII_ORG.statement}
            </p>
          </div>

          <div data-hero-media className="lg:col-span-6">
            <EditorialImage
              src="/images/hero-community.jpg"
              alt="Illustrative artwork of a multi-generational Muslim community gathered warmly in a sunlit courtyard"
              aspectClass="aspect-[16/11]"
              preload
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>
        </HeroMotion>
      </section>

      <div className="editorial-rule mx-auto max-w-6xl" aria-hidden="true" />

      {/* 2. WHO WE ARE */}
      <section aria-labelledby="who-we-are-heading" className="bg-ivory py-16 sm:py-20">
        <RevealGroup className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div data-reveal className="lg:col-span-6">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-burgundy/80">
              Who We Are
            </p>
            <h2
              id="who-we-are-heading"
              className="mt-2 font-serif text-3xl font-semibold text-burgundy sm:text-4xl"
            >
              {RSII_ORG.whoWeAreHeading}
            </h2>
            <div data-reveal-rule className="mt-4 h-0.5 w-14 bg-gold" aria-hidden="true" />
            <p className="mt-5 text-base leading-relaxed text-ink/85 sm:text-lg">
              {RSII_ORG.whoWeAreCopy}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Rooted in sincerity, trust, compassion, and practical service, RSII
              brings together education, youth development, and community relief
              in an organised, accountable way.
            </p>
            <div className="mt-7">
              <Link
                href="/about#our-story"
                className="inline-flex items-center gap-2 text-sm font-bold text-burgundy underline decoration-gold decoration-2 underline-offset-4 hover:text-burgundy-dark"
              >
                <span>Read Our Story &amp; Background</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div data-reveal className="lg:col-span-6">
            <EditorialImage
              src="/images/pillar-youth.jpg"
              alt="Illustrative artwork depicting young people and mentors learning and collaborating together"
              aspectClass="aspect-[4/3]"
            />
          </div>
        </RevealGroup>
      </section>


      {/* 3. GET INVOLVED (4 equal illustrated cards in 2-col desktop grid) */}
      <section aria-labelledby="get-involved-preview-heading" className="bg-ivory py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Participate"
            title="Get Involved with RSII"
            description="Discover how you can learn, contribute your time, build partnerships, or support community initiatives."
            align="center"
          />

          <RevealGroup className="mt-12 grid gap-6 md:grid-cols-2" stagger={0.08}>
            {getInvolvedCards.map((card) => (
              <Link
                key={card.title}
                data-reveal
                href={card.href}
                className={`group flex flex-col justify-between gap-6 rounded-2xl border border-gold/45 p-7 shadow-sm transition-all hover:-translate-y-0.5 hover:border-burgundy/40 hover:shadow-md sm:flex-row sm:items-center ${card.bgClass}`}
              >
                <div className="space-y-2.5">
                  <h3 className="font-serif text-2xl font-semibold text-burgundy">
                    {card.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-ink/85">
                    {card.description}
                  </p>
                  <span className="inline-flex items-center gap-1.5 pt-1 text-sm font-bold text-burgundy group-hover:underline">
                    <span>Explore Option</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
                <div className="shrink-0 self-end sm:self-center">
                  {card.illustration}
                </div>
              </Link>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* 4. DONATE */}
      <section
        aria-labelledby="home-donate-heading"
        className="dark-surface bg-burgundy py-16 text-ivory sm:py-20"
      >
        <RevealGroup className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <p
            data-reveal
            className="text-xs font-bold uppercase tracking-[0.2em] text-gold"
          >
            Make a Difference
          </p>
          <h2
            id="home-donate-heading"
            data-reveal
            className="mt-2 font-serif text-3xl font-semibold text-ivory sm:text-4xl"
          >
            Your Support Makes a Difference
          </h2>
          <div
            data-reveal-rule
            className="mx-auto mt-4 h-0.5 w-14 bg-gold"
            aria-hidden="true"
          />
          <p
            data-reveal
            className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-ivory/85"
          >
            Your contributions help advance Islamic education, youth
            development, and practical community service across Radiant Souls
            Islamic Initiative.
          </p>
          <div data-reveal className="mt-8">
            <Link
              href="/donate"
              className="inline-flex items-center gap-2 rounded-full bg-gold px-7 py-3 text-sm font-bold text-burgundy-dark transition-colors hover:bg-ivory"
            >
              <span>Donate to RSII</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </RevealGroup>
      </section>
    </>
  );
}
