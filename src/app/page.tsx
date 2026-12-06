import Link from "next/link";
import { ArrowRight, CheckCircle2, ShieldCheck } from "lucide-react";
import {
  MEDIA_CATEGORIES,
  MEDIA_REFLECTIONS,
  NEWS_UPDATES,
  PILLARS,
  PROGRAMMES,
  RSII_ORG,
} from "@/data/rsii";
import { EditorialImage } from "@/components/EditorialImage";
import {
  JoinProgrammeIllustration,
  PartnerIllustration,
  SupportIllustration,
  VolunteerIllustration,
} from "@/components/GetInvolvedIllustrations";
import { NewsletterSection } from "@/components/NewsletterSection";
import { SectionHeading } from "@/components/SectionHeading";
import { SeedlingMotif } from "@/components/SeedlingMotif";
import { PendingNoticeBadge, StatusBadge } from "@/components/StatusBadge";
import { HeroMotion } from "@/components/motion/HeroMotion";
import { RevealGroup } from "@/components/motion/RevealGroup";

export default function HomePage() {
  const featuredMedia = MEDIA_REFLECTIONS.find((m) => m.featured) ?? MEDIA_REFLECTIONS[0];
  const secondaryMedia = MEDIA_REFLECTIONS.filter((m) => m.slug !== featuredMedia.slug).slice(0, 2);
  const recentNews = NEWS_UPDATES.slice(0, 3);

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

      {/* 3. THREE MAIN PILLARS (Editorial Alternating Rows) */}
      <section
        aria-labelledby="pillars-heading"
        className="border-y border-gold/30 bg-ivory-soft py-16 sm:py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Our Focus"
            title="Three Main Pillars"
            description="Every RSII activity is anchored in three interconnected areas of growth and service."
          />

          <div className="mt-12 space-y-16">
            {PILLARS.map((pillar, index) => {
              const reversed = index % 2 === 1;
              return (
                <RevealGroup
                  key={pillar.id}
                  direction={reversed ? "right" : "left"}
                >
                  <article className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
                    <div
                      data-reveal
                      className={`lg:col-span-6 ${
                        reversed ? "lg:order-2" : "lg:order-1"
                      }`}
                    >
                      <EditorialImage
                        src={pillar.image}
                        alt={pillar.imageAlt}
                        aspectClass="aspect-[4/3]"
                      />
                    </div>
                    <div
                      data-reveal
                      className={`lg:col-span-6 ${
                        reversed ? "lg:order-1" : "lg:order-2"
                      }`}
                    >
                      <p className="text-xs font-bold uppercase tracking-[0.2em] text-navy/80">
                        {pillar.eyebrow}
                      </p>
                      <h3 className="mt-2 font-serif text-3xl font-semibold text-burgundy">
                        {pillar.title}
                      </h3>
                      <p className="mt-4 text-base leading-relaxed text-ink/85">
                        {pillar.description}
                      </p>
                      <ul className="mt-5 space-y-2 text-sm text-muted">
                        {pillar.focusAreas.map((area) => (
                          <li key={area} className="flex items-start gap-2.5">
                            <CheckCircle2
                              className="mt-0.5 h-4 w-4 shrink-0 text-burgundy"
                              aria-hidden="true"
                            />
                            <span>{area}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-6">
                        <Link
                          href={pillar.href}
                          className="inline-flex items-center gap-2 text-sm font-bold text-burgundy hover:underline hover:decoration-gold hover:underline-offset-4"
                        >
                          <span>Explore {pillar.title}</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </article>
                </RevealGroup>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. FEATURED INITIATIVES (Three equal image-led cards) */}
      <section aria-labelledby="featured-initiatives-heading" className="bg-ivory py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              eyebrow="Programmes & Projects"
              title="Featured Initiatives"
              description="Confirmed RSII programmes and their current status — clearly distinguishing active work from initiatives still in planning."
            />
            <Link
              href="/initiatives"
              className="inline-flex items-center gap-2 text-sm font-bold text-burgundy underline decoration-gold decoration-2 underline-offset-4"
            >
              <span>View All Initiatives</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <RevealGroup className="mt-10 grid gap-8 md:grid-cols-3" stagger={0.09}>
            {PROGRAMMES.map((item) => (
              <article
                key={item.slug}
                data-reveal
                className="flex flex-col overflow-hidden rounded-2xl border border-gold/40 bg-ivory-soft shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="p-4 pb-0">
                  <EditorialImage
                    src={item.image}
                    alt={item.imageAlt}
                    caption=""
                    aspectClass="aspect-[4/3]"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center justify-between gap-2">
                    <StatusBadge status={item.status} />
                    <span className="text-xs font-medium text-muted">
                      {item.scheduleOrFormat.split(" ")[0]}
                    </span>
                  </div>
                  <h3 className="mt-4 font-serif text-2xl font-semibold text-burgundy">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-ink/85">
                    {item.summary}
                  </p>
                  <div className="mt-6 border-t border-gold/30 pt-4">
                    <Link
                      href={`/initiatives/${item.slug}`}
                      className="inline-flex items-center gap-2 text-sm font-bold text-burgundy hover:text-burgundy-dark"
                    >
                      <span>
                        {item.status === "Planned"
                          ? "Learn More & Express Interest"
                          : "View Programme Details"}
                      </span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* 5. MEDIA & REFLECTIONS (Magazine-style editorial layout, distinct from News) */}
      <section
        aria-labelledby="media-heading"
        className="border-t border-gold/30 bg-ivory-soft py-16 sm:py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <SectionHeading
              eyebrow="Media & Reflections"
              title="Thoughtful Islamic Reading & Voices"
              description="Distinct from organisational news, this editorial space houses reflections, reminders, letters, and youth voices reviewed before publication."
            />
            <div className="flex flex-wrap gap-2">
              {MEDIA_CATEGORIES.map((category) => (
                <span
                  key={category}
                  className="rounded-full border border-burgundy/20 bg-ivory px-3 py-1 text-xs font-bold text-burgundy"
                >
                  {category}
                </span>
              ))}
            </div>
          </div>

          <RevealGroup className="mt-10 grid gap-8 lg:grid-cols-12" stagger={0.09}>
            {/* Prominent featured article */}
            <article
              data-reveal
              className="lg:col-span-7 rounded-2xl border border-gold/45 bg-ivory p-6 shadow-sm sm:p-8"
            >
              {featuredMedia.image && (
                <EditorialImage
                  src={featuredMedia.image}
                  alt={featuredMedia.imageAlt ?? featuredMedia.title}
                  aspectClass="aspect-[16/9]"
                  caption="Illustrative editorial artwork"
                />
              )}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <span className="text-xs font-bold uppercase tracking-wider text-navy">
                  {featuredMedia.category}
                </span>
                <PendingNoticeBadge label="Pending Scholar Review" />
              </div>
              <h3 className="mt-3 font-serif text-3xl font-semibold text-burgundy">
                {featuredMedia.title}
              </h3>
              <p className="mt-3 text-base leading-relaxed text-ink/85">
                {featuredMedia.excerpt}
              </p>
              <p className="mt-4 text-xs italic text-muted">
                {featuredMedia.statusNote}
              </p>
            </article>

            {/* Two smaller articles */}
            <div data-reveal className="flex flex-col justify-between gap-6 lg:col-span-5">
              {secondaryMedia.map((article) => (
                <article
                  key={article.slug}
                  className="flex flex-1 flex-col justify-between rounded-2xl border border-gold/45 bg-ivory p-6 shadow-sm"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-navy">
                        {article.category}
                      </span>
                      <PendingNoticeBadge label="Editorial Preview" />
                    </div>
                    <h3 className="mt-3 font-serif text-2xl font-semibold text-burgundy">
                      {article.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-ink/85">
                      {article.excerpt}
                    </p>
                  </div>
                  <p className="mt-4 border-t border-gold/25 pt-3 text-xs italic text-muted">
                    {article.statusNote}
                  </p>
                </article>
              ))}

              <div className="rounded-xl border border-navy/20 bg-navy/5 p-4 text-xs leading-relaxed text-navy">
                <strong>Editorial Review Commitment:</strong> Religious content
                is published only after review and approval by the Founder and a
                designated Islamic scholar or qualified reviewer.
              </div>
            </div>
          </RevealGroup>
        </div>
      </section>

      {/* 6. NEWS & UPDATES PREVIEW (Lavender Grey #EAE7EB) */}
      <section
        aria-labelledby="news-preview-heading"
        className="bg-lavender py-16 sm:py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              eyebrow="Organisational Feed"
              title="News & Updates"
              description="Recent announcements, project milestones, and community notices. Sample cards below illustrate the layout while verified publication dates are finalised."
            />
            <Link
              href="/news"
              className="inline-flex items-center gap-2 rounded-full border border-burgundy bg-ivory-soft px-5 py-2.5 text-sm font-bold text-burgundy transition-colors hover:bg-burgundy hover:text-ivory"
            >
              <span>View All Updates</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <RevealGroup className="mt-10 grid gap-6 md:grid-cols-3" stagger={0.08}>
            {recentNews.map((news) => (
              <article
                key={news.slug}
                data-reveal
                className="flex flex-col overflow-hidden rounded-2xl border border-burgundy/15 bg-ivory-soft shadow-sm"
              >
                <div className="p-4 pb-0">
                  <EditorialImage
                    src={news.image}
                    alt={news.imageAlt}
                    caption=""
                    aspectClass="aspect-[16/10]"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold uppercase tracking-wider text-navy">
                      {news.category}
                    </span>
                    <span className="text-muted">{news.dateLabel}</span>
                  </div>
                  <h3 className="mt-3 font-serif text-xl font-semibold leading-snug text-burgundy">
                    {news.headline}
                  </h3>
                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-ink/85">
                    {news.preview}
                  </p>
                  <div className="mt-5 flex items-center justify-between border-t border-gold/30 pt-4">
                    <Link
                      href={`/news/${news.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-burgundy hover:underline"
                    >
                      <span>Read More</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    {news.isPlaceholder && (
                      <span className="text-[11px] font-bold uppercase tracking-wider text-muted">
                        Sample Layout
                      </span>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* 7. OUR WORK IN ACTION (Immediately before Get Involved — NO invented stats/testimonials) */}
      <section
        aria-labelledby="work-in-action-heading"
        className="dark-surface bg-navy py-16 text-ivory sm:py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            theme="dark"
            eyebrow="Accountability & Reality"
            title="Our Work in Action"
            description="We share genuine project highlights rather than unverified figures. As verified field reports are approved, project updates and summaries will appear here."
          />

          <RevealGroup className="mt-10 grid gap-6 md:grid-cols-3" stagger={0.08}>
            <div
              data-reveal
              className="rounded-2xl border border-gold/30 bg-ivory/5 p-6"
            >
              <StatusBadge status="Active" />
              <h3 className="mt-4 font-serif text-2xl font-semibold text-gold">
                Weekly Water Access
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-ivory/85">
                Through the Friday Water Project, RSII maintains an active,
                consistent weekly effort providing clean drinking water in
                community spaces.
              </p>
            </div>

            <div
              data-reveal
              className="rounded-2xl border border-gold/30 bg-ivory/5 p-6"
            >
              <StatusBadge status="Active" />
              <h3 className="mt-4 font-serif text-2xl font-semibold text-gold">
                Accessible Learning Circles
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-ivory/85">
                Online Islamic Sessions &amp; Workshops bring learners together
                for structured guidance, character reflection, and practical
                understanding.
              </p>
            </div>

            <div
              data-reveal
              className="rounded-2xl border border-gold/30 bg-ivory/5 p-6"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-gold">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Transparency First</span>
              </div>
              <h3 className="mt-4 font-serif text-2xl font-semibold text-gold">
                Structured Reporting
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-ivory/85">
                RSII is establishing separated donation, expenditure, and stock
                registers ahead of Ramadan 2027 so restricted gifts remain
                clearly accounted for.
              </p>
            </div>
          </RevealGroup>
        </div>
      </section>

      {/* 8. GET INVOLVED PREVIEW (4 equal illustrated cards in 2-col desktop grid) */}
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

      {/* 9. NEWSLETTER */}
      <NewsletterSection />
    </>
  );
}
