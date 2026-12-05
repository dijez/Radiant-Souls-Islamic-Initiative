import type { Metadata } from "next";
import Link from "next/link";
import { Building2, FileText, Scale, ShieldCheck } from "lucide-react";
import { RSII_ORG } from "@/data/rsii";
import { PendingNoticeBadge } from "@/components/StatusBadge";

export const metadata: Metadata = {
  title: "Governance",
  description:
    "Organisational structure, leadership oversight, financial accountability, and integrity commitments of Radiant Souls Islamic Initiative (RSII).",
};

const GOVERNANCE_SECTIONS = [
  {
    number: "01",
    title: "Organisational Structure",
    icon: Building2,
    paragraphs: [
      "Radiant Souls Islamic Initiative (RSII) operates as a non-profit, non-political organisation structured to separate strategic oversight from day-to-day coordination of educational, youth, and community programmes.",
      "Its Constitution serves as the primary foundational document defining organisational aims, membership principles, and functional roles across administration, communications, programmes, and community projects.",
    ],
  },
  {
    number: "02",
    title: "Leadership & Oversight",
    icon: Scale,
    paragraphs: [
      "Strategic direction and institutional accountability are overseen by RSII's governing body alongside the Executive Council in accordance with the Constitution.",
      "Decisions relating to programme launches, partnerships, financial stewardship, and public communications are subject to leadership oversight. Individual officeholder names are not published on this website.",
    ],
  },
  {
    number: "03",
    title: "Financial Accountability",
    icon: FileText,
    paragraphs: [
      "RSII is committed to maintaining clear, auditable financial documentation separating general donations, project-restricted contributions, approved expenditures, and seasonal distribution stock records.",
      "Online donations processed through Selar are designed to reconcile with internal donation registers. Confidential donor records and beneficiary identities are protected while approved project summaries may be published for community transparency.",
    ],
  },
  {
    number: "04",
    title: "Commitment to Integrity",
    icon: ShieldCheck,
    paragraphs: [
      "Integrity guides both our community work and our public communication. RSII does not publish unverified statistics, fabricated testimonials, or unconfirmed programme launch claims.",
      "Religious reflections and educational materials undergo review by the Founder and a designated Islamic scholar or qualified reviewer before publication, and youth participation is governed by safeguarding and parental consent requirements.",
    ],
  },
] as const;

export default function GovernancePage() {
  return (
    <section className="bg-ivory py-14 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* 11.1 Introduction */}
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-burgundy/80">
            Accountability &amp; Stewardship
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-burgundy sm:text-5xl">
            Governance
          </h1>
          <div className="mt-4 h-0.5 w-16 bg-gold" aria-hidden="true" />
          <p className="mt-5 text-base leading-relaxed text-ink/85 sm:text-lg">
            Radiant Souls Islamic Initiative (RSII) is committed to responsible
            leadership, transparent stewardship of resources, and integrity in
            every programme and public statement.
          </p>
        </div>

        {/* Constitutional & CAC Reference Notice */}
        <div className="mt-8 rounded-2xl border border-navy/25 bg-ivory-soft p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-serif text-xl font-semibold text-navy">
              Constitutional Basis &amp; Registration Status
            </h2>
            <PendingNoticeBadge label="CAC Wording Pending Verification" />
          </div>
          <p className="mt-2.5 text-sm leading-relaxed text-ink/85">
            The RSII Constitution is the primary source for official governance
            information and is not published as a downloadable public document
            at this stage.
          </p>
          <p className="mt-2 text-xs leading-relaxed text-muted">
            {RSII_ORG.cacNote}
          </p>
        </div>

        {/* 11.2 Four Structured Sections */}
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {GOVERNANCE_SECTIONS.map((section) => {
            const Icon = section.icon;
            return (
              <article
                key={section.number}
                className="rounded-2xl border border-gold/50 bg-ivory-soft p-6 shadow-sm sm:p-8"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-burgundy/10 text-burgundy">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-serif text-2xl font-semibold text-gold">
                    {section.number}
                  </span>
                </div>
                <h2 className="mt-4 font-serif text-2xl font-semibold text-burgundy">
                  {section.title}
                </h2>
                <div className="mt-3 space-y-3 text-sm leading-relaxed text-ink/85">
                  {section.paragraphs.map((text, idx) => (
                    <p key={idx}>{text}</p>
                  ))}
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-burgundy p-6 text-ivory sm:p-8">
          <div>
            <h2 className="font-serif text-2xl font-semibold">
              Questions About Governance or Accountability?
            </h2>
            <p className="mt-1 text-sm text-ivory/85">
              Reach out to our team via the official enquiry form.
            </p>
          </div>
          <Link
            href="/contact"
            className="rounded-full bg-gold px-6 py-2.5 text-sm font-bold text-burgundy-dark hover:bg-ivory"
          >
            Contact RSII
          </Link>
        </div>
      </div>
    </section>
  );
}

