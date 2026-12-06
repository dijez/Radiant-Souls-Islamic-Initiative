"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertCircle, ArrowRight, ExternalLink, Lock } from "lucide-react";
import { useMemo, useState } from "react";
import { DONATION_OPTIONS } from "@/data/rsii";
import { RevealOnMount } from "@/components/motion/RevealOnMount";

type CurrencyCode = "NGN" | "USD";

export function DonateBuilder() {
  const searchParams = useSearchParams();
  const initialProjectParam = searchParams.get("project");

  const validInitial = DONATION_OPTIONS.some(
    (opt) => opt.id === initialProjectParam
  )
    ? initialProjectParam!
    : "general";

  const [donationType, setDonationType] = useState<"General" | "Project-Specific">(
    validInitial === "general" ? "General" : "Project-Specific"
  );
  const [selectedProjectId, setSelectedProjectId] = useState<string>(validInitial);
  const [currency, setCurrency] = useState<CurrencyCode>("NGN");
  const [customAmount, setCustomAmount] = useState<string>("");
  const [showPendingNotice, setShowPendingNotice] = useState(false);

  const projectOptions = useMemo(
    () => DONATION_OPTIONS.filter((opt) => opt.type === "Project-Specific"),
    []
  );

  const activeOption = useMemo(() => {
    if (donationType === "General") {
      return DONATION_OPTIONS[0];
    }
    return (
      projectOptions.find((p) => p.id === selectedProjectId) ?? projectOptions[0]
    );
  }, [donationType, selectedProjectId, projectOptions]);

  const parsedAmount = Number(customAmount);
  const hasValidAmount =
    customAmount.trim() !== "" && Number.isFinite(parsedAmount) && parsedAmount > 0;

  const currencySymbol = currency === "NGN" ? "₦" : "$";

  function handleSelectType(type: "General" | "Project-Specific") {
    setDonationType(type);
    setShowPendingNotice(false);
    if (type === "General") {
      setSelectedProjectId("general");
    } else if (selectedProjectId === "general") {
      setSelectedProjectId(projectOptions[0].id);
    }
  }

  function handleProceed() {
    if (activeOption.selarConfigured && activeOption.selarUrl) {
      window.location.href = activeOption.selarUrl;
      return;
    }
    setShowPendingNotice(true);
  }

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      {/* Left: Donation Configuration */}
      <div className="space-y-8 lg:col-span-7">
        {/* Step 1: General vs Project-Specific */}
        <div className="rounded-2xl border border-gold/45 bg-ivory-soft p-6 shadow-sm sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-navy">
            Step 1 — Donation Type
          </p>
          <h2 className="mt-1 font-serif text-2xl font-semibold text-burgundy">
            Choose How You Wish to Give
          </h2>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => handleSelectType("General")}
              aria-pressed={donationType === "General"}
              className={`rounded-xl border p-4 text-left transition-all ${
                donationType === "General"
                  ? "border-burgundy bg-burgundy text-ivory shadow-sm"
                  : "border-gold/50 bg-ivory text-ink hover:border-burgundy/50"
              }`}
            >
              <span className="block font-serif text-xl font-semibold">
                General Donation
              </span>
              <span
                className={`mt-1.5 block text-xs leading-relaxed ${
                  donationType === "General" ? "text-ivory/85" : "text-muted"
                }`}
              >
                Supports Islamic education, youth development, and community
                service across RSII.
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectType("Project-Specific")}
              aria-pressed={donationType === "Project-Specific"}
              className={`rounded-xl border p-4 text-left transition-all ${
                donationType === "Project-Specific"
                  ? "border-burgundy bg-burgundy text-ivory shadow-sm"
                  : "border-gold/50 bg-ivory text-ink hover:border-burgundy/50"
              }`}
            >
              <span className="block font-serif text-xl font-semibold">
                Project-Specific Donation
              </span>
              <span
                className={`mt-1.5 block text-xs leading-relaxed ${
                  donationType === "Project-Specific"
                    ? "text-ivory/85"
                    : "text-muted"
                }`}
              >
                Direct your contribution to a designated initiative or planned
                Ramadan project.
              </span>
            </button>
          </div>

          {donationType === "Project-Specific" && (
            <RevealOnMount y={8} duration={0.26}>
              <div className="mt-6 space-y-3">
              <label
                htmlFor="donation-project"
                className="block text-sm font-bold text-ink"
              >
                Select Project Designation
              </label>
              <select
                id="donation-project"
                value={activeOption.id}
                onChange={(e) => {
                  setSelectedProjectId(e.target.value);
                  setShowPendingNotice(false);
                }}
                className="w-full rounded-lg border border-burgundy/30 bg-ivory px-4 py-3 text-sm font-medium text-ink"
              >
                {projectOptions.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.title} — ({project.statusNote})
                  </option>
                ))}
              </select>

              <div className="rounded-xl border border-gold/40 bg-ivory p-4 text-xs leading-relaxed text-ink/85">
                <p className="font-bold text-burgundy">{activeOption.title}</p>
                <p className="mt-1">{activeOption.description}</p>
                <p className="mt-2 font-medium text-navy">
                  Restricted Fund Note: Restricted donations are tracked
                  separately in RSII&apos;s financial register and applied
                  according to approved project terms.
                </p>
              </div>
            </div>
            </RevealOnMount>
          )}
        </div>

        {/* Step 2: Currency & Amount */}
        <div className="rounded-2xl border border-gold/45 bg-ivory-soft p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-navy">
                Step 2 — Currency &amp; Amount
              </p>
              <h2 className="mt-1 font-serif text-2xl font-semibold text-burgundy">
                Select Currency &amp; Enter Amount
              </h2>
            </div>

            <div
              role="group"
              aria-label="Select currency"
              className="inline-flex rounded-full border border-burgundy/25 bg-ivory p-1"
            >
              {(["NGN", "USD"] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setCurrency(code)}
                  aria-pressed={currency === code}
                  className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                    currency === code
                      ? "bg-burgundy text-ivory"
                      : "text-burgundy hover:bg-burgundy/5"
                  }`}
                >
                  {code === "NGN" ? "NGN (₦)" : "USD ($)"}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-navy/20 bg-navy/5 p-4 text-xs leading-relaxed text-navy">
            <strong>Suggested Budget Amounts Pending:</strong> Suggested
            donation tiers are intentionally omitted until RSII&apos;s approved
            project budgets and cost estimates are confirmed (Spec 9.3). Please
            enter your preferred custom amount below.
          </div>

          <div className="mt-5">
            <label
              htmlFor="custom-donation-amount"
              className="block text-sm font-bold text-ink"
            >
              Custom Donation Amount ({currency})
            </label>
            <div className="relative mt-2">
              <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 font-serif text-lg font-semibold text-burgundy">
                {currencySymbol}
              </span>
              <input
                id="custom-donation-amount"
                type="number"
                min="1"
                step="any"
                inputMode="decimal"
                value={customAmount}
                onChange={(e) => {
                  setCustomAmount(e.target.value);
                  setShowPendingNotice(false);
                }}
                placeholder="Enter amount"
                className="w-full rounded-lg border border-burgundy/30 bg-ivory py-3 pr-4 pl-10 text-base font-medium text-ink placeholder:text-muted/60"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Right: Pre-Payment Summary & Selar Status */}
      <aside className="lg:col-span-5">
        <div className="sticky top-24 rounded-2xl border border-gold/55 bg-ivory-soft p-6 shadow-md sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-navy">
            Donation Summary
          </p>
          <h2 className="mt-1 font-serif text-2xl font-semibold text-burgundy">
            Review Before Checkout
          </h2>

          <dl className="mt-6 space-y-4 border-y border-gold/35 py-5 text-sm">
            <div className="flex items-start justify-between gap-4">
              <dt className="text-muted">Donation Type</dt>
              <dd className="text-right font-bold text-ink">{donationType}</dd>
            </div>
            <div className="flex items-start justify-between gap-4">
              <dt className="text-muted">Project Designation</dt>
              <dd className="text-right font-bold text-burgundy">
                {activeOption.title}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-4">
              <dt className="text-muted">Currency</dt>
              <dd className="text-right font-bold text-ink">{currency}</dd>
            </div>
            <div className="flex items-start justify-between gap-4">
              <dt className="text-muted">Selected Amount</dt>
              <dd className="text-right font-serif text-2xl font-semibold text-burgundy">
                {hasValidAmount
                  ? `${currencySymbol}${parsedAmount.toLocaleString()}`
                  : "Not entered"}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-4">
              <dt className="text-muted">Payment Platform</dt>
              <dd className="text-right font-bold text-navy">Selar</dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={handleProceed}
            disabled={!hasValidAmount}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-burgundy px-6 py-3.5 text-sm font-bold text-ivory shadow-sm transition-colors hover:bg-burgundy-dark disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Lock className="h-4 w-4" aria-hidden="true" />
            <span>Proceed to Donate via Selar</span>
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </button>

          {!hasValidAmount && (
            <p className="mt-2 text-center text-xs text-muted">
              Enter a custom amount to review your checkout readiness.
            </p>
          )}

          {showPendingNotice && (
            <RevealOnMount y={8} duration={0.25}>
              <div
                role="status"
                className="mt-5 rounded-xl border border-burgundy/30 bg-ivory p-4 text-xs leading-relaxed text-ink"
              >
              <div className="flex items-start gap-2.5 text-burgundy">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <p className="font-bold">
                  Selar Checkout Integration Pending Verification (Stage 4)
                </p>
              </div>
              <p className="mt-2 text-muted">
                Per RSII&apos;s launch rules, live payment links are only enabled
                once the official Selar account, project-specific checkout URLs,
                custom-amount support, international currencies, and
                reconciliation references are verified and tested.
              </p>
              <p className="mt-2 text-muted">
                No payment has been charged, and no donation receipt is issued
                until Selar confirms payment.
              </p>
              <Link
                href={`/contact?category=Donations+%26+Project+Support&subject=${encodeURIComponent(
                  `Donation Support Enquiry: ${activeOption.title}`
                )}`}
                className="mt-3 inline-flex items-center gap-1.5 font-bold text-burgundy underline decoration-gold underline-offset-4"
              >
                <span>Enquire About Supporting {activeOption.title}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
            </RevealOnMount>
          )}
        </div>
      </aside>
    </div>
  );
}

