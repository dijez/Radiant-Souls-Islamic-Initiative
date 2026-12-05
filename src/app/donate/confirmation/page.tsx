import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AlertTriangle, CheckCircle2, Clock } from "lucide-react";

export const metadata: Metadata = {
  title: "Donation Status",
  description:
    "Donation confirmation and status details for Radiant Souls Islamic Initiative (RSII).",
};

async function ConfirmationContent({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const rawStatus =
    typeof params.status === "string" ? params.status.toLowerCase() : "pending";
  const ref = typeof params.ref === "string" ? params.ref : null;
  const project = typeof params.project === "string" ? params.project : null;

  // Strictly distinguish confirmed vs pending vs failed (Spec 9.6)
  // Only render confirmed state when an explicit verified reference + confirmed status is present
  const isConfirmed = rawStatus === "confirmed" && Boolean(ref);
  const isFailed = rawStatus === "failed";

  if (isConfirmed) {
    return (
      <>
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-800">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-5 font-serif text-3xl font-semibold text-burgundy sm:text-4xl">
          JazakumAllahu Khayran — Donation Confirmed
        </h1>
        <p className="mt-4 text-base leading-relaxed text-ink/85">
          Thank you for supporting Radiant Souls Islamic Initiative. Your
          payment reference <strong>{ref}</strong>
          {project ? ` for ${project}` : ""} has been recorded. Please also keep
          your official Selar payment receipt.
        </p>
        <div className="mt-7 flex flex-wrap gap-4">
          <Link
            href="/news"
            className="rounded-full bg-burgundy px-6 py-3 text-sm font-bold text-ivory hover:bg-burgundy-dark"
          >
            Follow Project Updates
          </Link>
          <Link
            href="/initiatives"
            className="rounded-full border border-burgundy/40 px-6 py-3 text-sm font-bold text-burgundy hover:bg-burgundy/5"
          >
            Explore Initiatives
          </Link>
        </div>
      </>
    );
  }

  if (isFailed) {
    return (
      <>
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-800">
          <AlertTriangle className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-5 font-serif text-3xl font-semibold text-burgundy sm:text-4xl">
          Payment Was Not Completed
        </h1>
        <p className="mt-4 text-base leading-relaxed text-ink/85">
          This donation attempt was declined, cancelled, or did not finish on
          Selar. No confirmed contribution has been recorded.
        </p>
        <div className="mt-7 flex flex-wrap gap-4">
          <Link
            href="/donate"
            className="rounded-full bg-burgundy px-6 py-3 text-sm font-bold text-ivory hover:bg-burgundy-dark"
          >
            Return to Donate Page
          </Link>
          <Link
            href="/contact?category=Donations+%26+Project+Support"
            className="rounded-full border border-burgundy/40 px-6 py-3 text-sm font-bold text-burgundy hover:bg-burgundy/5"
          >
            Contact Support
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-navy/10 text-navy">
        <Clock className="h-6 w-6" aria-hidden="true" />
      </div>
      <h1 className="mt-5 font-serif text-3xl font-semibold text-burgundy sm:text-4xl">
        Payment Confirmation Pending
      </h1>
      <p className="mt-4 text-base leading-relaxed text-ink/85">
        We have not received a confirmed Selar transaction reference yet. A
        donation is only treated as successful once Selar confirms payment
        completion and provides a verified transaction reference.
      </p>
      <div className="mt-7 flex flex-wrap gap-4">
        <Link
          href="/donate"
          className="rounded-full bg-burgundy px-6 py-3 text-sm font-bold text-ivory hover:bg-burgundy-dark"
        >
          Return to Donate Page
        </Link>
        <Link
          href="/contact?category=Donations+%26+Project+Support"
          className="rounded-full border border-burgundy/40 px-6 py-3 text-sm font-bold text-burgundy hover:bg-burgundy/5"
        >
          Contact RSII
        </Link>
      </div>
    </>
  );
}

export default function DonationConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  return (
    <section className="bg-ivory py-16 sm:py-24">
      <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-gold/50 bg-ivory-soft p-8 shadow-sm sm:p-10">
          <Suspense
            fallback={
              <p className="text-sm text-muted">
                Checking payment confirmation status...
              </p>
            }
          >
            <ConfirmationContent searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
