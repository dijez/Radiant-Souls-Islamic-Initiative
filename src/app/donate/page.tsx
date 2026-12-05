import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { FileSpreadsheet, ShieldCheck } from "lucide-react";
import { RSII_ORG } from "@/data/rsii";
import { DonateBuilder } from "@/components/DonateBuilder";
import { PendingNoticeBadge } from "@/components/StatusBadge";

export const metadata: Metadata = {
  title: "Donate",
  description:
    "Support Radiant Souls Islamic Initiative (RSII) programmes and community relief through transparent general or project-specific donations via Selar.",
};

export default function DonatePage() {
  return (
    <>
      {/* 9.1 Introduction */}
      <section className="bg-ivory py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-burgundy/80">
              Support RSII
            </p>
            <h1 className="mt-2 font-serif text-4xl font-semibold text-burgundy sm:text-5xl">
              Give with Purpose. Make a Lasting Difference.
            </h1>
            <div className="mt-4 h-0.5 w-16 bg-gold" aria-hidden="true" />
            <p className="mt-5 text-base leading-relaxed text-ink/85 sm:text-lg">
              “Your generosity can help nurture faith, inspire growth and bring
              meaningful support to communities. Every contribution helps advance
              the work of Radiant Souls Islamic Initiative.”
            </p>
          </div>

          <div className="mt-10">
            <Suspense
              fallback={
                <div className="rounded-2xl border border-gold/40 bg-ivory-soft p-8 text-sm text-muted">
                  Loading donation options...
                </div>
              }
            >
              <DonateBuilder />
            </Suspense>
          </div>
        </div>
      </section>

      {/* 9.5 Financial Transparency Section */}
      <section
        aria-labelledby="financial-transparency-heading"
        className="border-t border-gold/30 bg-ivory-soft py-16 sm:py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-2">
            {/* Financial Accountability Statement */}
            <div className="rounded-2xl border border-gold/45 bg-ivory p-6 shadow-sm sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 text-burgundy">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                  <h2
                    id="financial-transparency-heading"
                    className="font-serif text-2xl font-semibold"
                  >
                    Financial Accountability
                  </h2>
                </div>
                <PendingNoticeBadge label="Working Draft — Approval Pending" />
              </div>

              <blockquote className="mt-5 border-l-2 border-gold pl-4 text-sm leading-relaxed text-ink/90 sm:text-base">
                “{RSII_ORG.accountabilityDraft}”
              </blockquote>

              <p className="mt-4 text-xs leading-relaxed text-muted">
                Note: The statement above is a working accountability draft
                awaiting formal Founder approval prior to public launch.
              </p>
            </div>

            {/* Project Updates & Reports */}
            <div className="rounded-2xl border border-gold/45 bg-ivory p-6 shadow-sm sm:p-8">
              <div className="inline-flex items-center gap-2 text-navy">
                <FileSpreadsheet className="h-5 w-5" aria-hidden="true" />
                <h2 className="font-serif text-2xl font-semibold text-burgundy">
                  Project Updates &amp; Reports
                </h2>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-ink/85">
                RSII maintains internal donation, expenditure, budget, and
                distribution registers designed to reconcile with Selar
                transactions. As projects progress, approved public updates will
                cover:
              </p>

              <ul className="mt-4 space-y-2 text-sm text-ink/85">
                <li>• Project progress and activities completed</li>
                <li>• Supplies purchased and distributed</li>
                <li>• Approved photographs (with appropriate consent)</li>
                <li>• Published financial summaries protecting donor and beneficiary privacy</li>
              </ul>

              <div className="mt-6 flex flex-wrap gap-4 border-t border-gold/30 pt-4 text-xs font-bold">
                <Link
                  href="/governance"
                  className="text-burgundy underline decoration-gold underline-offset-4"
                >
                  Read Governance Framework →
                </Link>
                <Link
                  href="/donate/confirmation?status=pending"
                  className="text-navy hover:underline"
                >
                  Preview Payment Status Handling →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

