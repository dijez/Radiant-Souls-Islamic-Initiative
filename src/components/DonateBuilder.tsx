"use client";


import { useSearchParams } from "next/navigation";
import { AlertCircle, Lock } from "lucide-react"; import { useMemo, useState } from "react";
import { DONATION_OPTIONS } from "@/data/rsii";
import { RevealOnMount } from "@/components/motion/RevealOnMount";
import {
  DEFAULT_CURRENCY,
  DONATION_CURRENCIES,
  type CurrencyCode,
} from "@/lib/currencies";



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
  const [currency, setCurrency] = useState<CurrencyCode>(DEFAULT_CURRENCY);
  const [customAmount, setCustomAmount] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [donorName, setDonorName] = useState("");
  const [donorEmail, setDonorEmail] = useState("");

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

  const hasValidDonorDetails =
    donorName.trim() !== "" &&
    donorEmail.trim() !== "" &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(donorEmail.trim());

  const currencyConfig = DONATION_CURRENCIES.find(
    (item) => item.code === currency
  );

  const currencySymbol = currencyConfig?.symbol ?? "₦";

  function handleSelectType(type: "General" | "Project-Specific") {
    setDonationType(type);
    setCheckoutError("");
    if (type === "General") {
      setSelectedProjectId("general");
    } else if (selectedProjectId === "general") {
      setSelectedProjectId(projectOptions[0].id);
    }
  }

  async function handleProceed() {
    if (isSubmitting || !hasValidAmount || !hasValidDonorDetails) {
      return;
    }

    setIsSubmitting(true);
    setCheckoutError("");

    try {
      const response = await fetch("/api/donations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          donorName: donorName.trim(),
          donorEmail: donorEmail.trim(),
          projectId: activeOption.id,
          currency,
          amount: customAmount.trim(),
        }),
      });

      let result: {
        ok?: boolean;
        authorizationUrl?: unknown;
        message?: unknown;
      };

      try {
        result = await response.json();
      } catch {
        throw new Error("The server returned an invalid response.");
      }

      if (
        !response.ok ||
        result.ok !== true ||
        typeof result.authorizationUrl !== "string"
      ) {
        throw new Error(
          typeof result.message === "string"
            ? result.message
            : "We could not initialize your donation. Please try again."
        );
      }

      window.location.assign(result.authorizationUrl);
    } catch (error) {
      console.error("Donation checkout error:", error);

      setCheckoutError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );

      setIsSubmitting(false);
    }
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
              className={`rounded-xl border p-4 text-left transition-all ${donationType === "General"
                ? "border-burgundy bg-burgundy text-ivory shadow-sm"
                : "border-gold/50 bg-ivory text-ink hover:border-burgundy/50"
                }`}
            >
              <span className="block font-serif text-xl font-semibold">
                General Donation
              </span>
              <span
                className={`mt-1.5 block text-xs leading-relaxed ${donationType === "General" ? "text-ivory/85" : "text-muted"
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
              className={`rounded-xl border p-4 text-left transition-all ${donationType === "Project-Specific"
                ? "border-burgundy bg-burgundy text-ivory shadow-sm"
                : "border-gold/50 bg-ivory text-ink hover:border-burgundy/50"
                }`}
            >
              <span className="block font-serif text-xl font-semibold">
                Project-Specific Donation
              </span>
              <span
                className={`mt-1.5 block text-xs leading-relaxed ${donationType === "Project-Specific"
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
                    setCheckoutError("");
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
              {DONATION_CURRENCIES.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setCurrency(item.code)}
                  aria-pressed={currency === item.code}
                  className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${currency === item.code
                    ? "bg-burgundy text-ivory"
                    : "text-burgundy hover:bg-burgundy/5"
                    }`}
                >
                  {item.label}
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
                  setCheckoutError("");
                }}
                placeholder="Enter amount"
                className="w-full rounded-lg border border-burgundy/30 bg-ivory py-3 pr-4 pl-10 text-base font-medium text-ink placeholder:text-muted/60"
              />
            </div>
          </div>
        </div>

        {/* STEP 3: DONER DETAILS */}
        <div className="rounded-2xl border border-gold/45 bg-ivory-soft p-6 shadow-sm sm:p-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-navy">
              Step 3 — Donor Details
            </p>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-burgundy">
              Your Information
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Please provide your details so we can record your donation and process
              your payment.
            </p>
          </div>

          <div className="mt-5 space-y-5">
            <div>
              <label
                htmlFor="donor-name"
                className="block text-sm font-bold text-ink"
              >
                Full Name
              </label>
              <input
                id="donor-name"
                type="text"
                autoComplete="name"
                required
                value={donorName}
                onChange={(e) => setDonorName(e.target.value)}
                placeholder="Enter your full name"
                className="mt-2 w-full rounded-lg border border-burgundy/30 bg-ivory px-4 py-3 text-base text-ink placeholder:text-muted/60"
              />
            </div>

            <div>
              <label
                htmlFor="donor-email"
                className="block text-sm font-bold text-ink"
              >
                Email Address
              </label>
              <input
                id="donor-email"
                type="email"
                autoComplete="email"
                required
                value={donorEmail}
                onChange={(e) => setDonorEmail(e.target.value)}
                placeholder="Enter your email address"
                className="mt-2 w-full rounded-lg border border-burgundy/30 bg-ivory px-4 py-3 text-base text-ink placeholder:text-muted/60"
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
              <dd className="text-right font-bold text-navy">Paystack</dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={handleProceed}
            disabled={
              !hasValidAmount ||
              !hasValidDonorDetails ||
              isSubmitting
            }
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-burgundy px-6 py-3.5 text-sm font-bold text-ivory shadow-sm transition-colors hover:bg-burgundy-dark disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Lock className="h-4 w-4" aria-hidden="true" />
            <span>
              {isSubmitting ? "Preparing Checkout..." : "Proceed to Donate"}
            </span>
          </button>

          {!hasValidAmount || !hasValidDonorDetails ? (
            <p className="mt-2 text-center text-xs text-muted">
              Enter a valid donation amount, your full name, and email address to continue.
            </p>
          ) : null}

          {checkoutError && (
            <div
              role="alert"
              className="mt-5 rounded-xl border border-red-300 bg-red-50 p-4 text-xs leading-relaxed text-red-800"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <p>{checkoutError}</p>
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

