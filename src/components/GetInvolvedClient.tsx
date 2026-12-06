"use client";

import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Info,
  ShieldAlert,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import {
  PARTNERSHIP_CATEGORIES,
  PROGRAMMES,
  VOLUNTEER_DEPARTMENTS,
} from "@/data/rsii";
import {
  JoinProgrammeIllustration,
  PartnerIllustration,
  SupportIllustration,
  VolunteerIllustration,
} from "@/components/GetInvolvedIllustrations";
import { StatusBadge } from "@/components/StatusBadge";
import { RevealOnMount } from "@/components/motion/RevealOnMount";

type SectionKey = "join-programme" | "volunteer" | "partner" | "support";

const AGE_RANGES = ["Under 18", "18–24", "25–34", "35–44", "45+"] as const;

export function GetInvolvedClient() {
  const [openSections, setOpenSections] = useState<Record<SectionKey, boolean>>({
    "join-programme": true,
    volunteer: false,
    partner: false,
    support: false,
  });

  // Volunteer form state (Stage 1)
  const [vName, setVName] = useState("");
  const [vEmail, setVEmail] = useState("");
  const [vAge, setVAge] = useState("");
  const [vDept, setVDept] = useState<string>(VOLUNTEER_DEPARTMENTS[0].name);
  const [vMessage, setVMessage] = useState("");
  const [vGuardianName, setVGuardianName] = useState("");
  const [vGuardianContact, setVGuardianContact] = useState("");
  const [vParentalConsent, setVParentalConsent] = useState(false);
  const [vStatus, setVStatus] = useState<
    "idle" | "submitting" | "delivered" | "staging" | "error"
  >("idle");
  const [vFeedback, setVFeedback] = useState("");

  // Partnership form state (Stage 1)
  const [pOrg, setPOrg] = useState("");
  const [pEmail, setPEmail] = useState("");
  const [pType, setPType] = useState<string>(PARTNERSHIP_CATEGORIES[0]);
  const [pSummary, setPSummary] = useState("");
  const [pStatus, setPStatus] = useState<
    "idle" | "submitting" | "delivered" | "staging" | "error"
  >("idle");
  const [pFeedback, setPFeedback] = useState("");

  useEffect(() => {
    const syncHash = () => {
      const hash = window.location.hash.replace("#", "") as SectionKey;
      if (
        hash === "join-programme" ||
        hash === "volunteer" ||
        hash === "partner" ||
        hash === "support"
      ) {
        setOpenSections((prev) => ({ ...prev, [hash]: true }));
      }
    };
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, []);

  function toggleSection(key: SectionKey) {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function openAndScrollTo(key: SectionKey) {
    setOpenSections((prev) => ({ ...prev, [key]: true }));
    const el = document.getElementById(key);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  // Order programmes: Active -> Upcoming -> Planned (Spec 8.4)
  const statusRank = { Active: 0, Upcoming: 1, Planned: 2 } as const;
  const orderedProgrammes = [...PROGRAMMES].sort(
    (a, b) => statusRank[a.status] - statusRank[b.status]
  );

  async function handleVolunteerSubmit(e: FormEvent) {
    e.preventDefault();
    setVStatus("submitting");
    setVFeedback("");
    try {
      const res = await fetch("/api/volunteer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: vName,
          email: vEmail,
          ageRange: vAge,
          department: vDept,
          message: vMessage,
          guardianName: vGuardianName,
          guardianContact: vGuardianContact,
          parentalConsent: vParentalConsent,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        delivered?: boolean;
        message?: string;
      };
      if (!res.ok) {
        setVStatus("error");
        setVFeedback(data.message || "Please check the required fields.");
        return;
      }
      if (data.delivered) {
        setVStatus("delivered");
        setVFeedback(data.message || "Volunteer interest submitted.");
        setVName("");
        setVEmail("");
        setVAge("");
        setVMessage("");
        setVGuardianName("");
        setVGuardianContact("");
        setVParentalConsent(false);
      } else {
        setVStatus("staging");
        setVFeedback(
          data.message ||
            "Form validation succeeded; live submission activates once email delivery is configured."
        );
      }
    } catch {
      setVStatus("error");
      setVFeedback("A network error occurred. Please try again.");
    }
  }

  async function handlePartnerSubmit(e: FormEvent) {
    e.preventDefault();
    setPStatus("submitting");
    setPFeedback("");
    try {
      const res = await fetch("/api/partnership", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          organisationOrName: pOrg,
          email: pEmail,
          partnershipType: pType,
          summary: pSummary,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        delivered?: boolean;
        message?: string;
      };
      if (!res.ok) {
        setPStatus("error");
        setPFeedback(data.message || "Please check the required fields.");
        return;
      }
      if (data.delivered) {
        setPStatus("delivered");
        setPFeedback(data.message || "Partnership enquiry submitted.");
        setPOrg("");
        setPEmail("");
        setPSummary("");
      } else {
        setPStatus("staging");
        setPFeedback(
          data.message ||
            "Form validation succeeded; live submission activates once email delivery is configured."
        );
      }
    } catch {
      setPStatus("error");
      setPFeedback("A network error occurred. Please try again.");
    }
  }

  const overviewCards: {
    key: SectionKey;
    title: string;
    description: string;
    bg: string;
    illustration: React.ReactNode;
  }[] = [
    {
      key: "join-programme",
      title: "1. Join a Programme",
      description: "Take part in learning, development and community programmes.",
      bg: "bg-ivory-soft",
      illustration: <JoinProgrammeIllustration />,
    },
    {
      key: "volunteer",
      title: "2. Volunteer",
      description: "Contribute your skills, time and experience.",
      bg: "bg-[#F6EFE8]",
      illustration: <VolunteerIllustration />,
    },
    {
      key: "partner",
      title: "3. Partner with RSII",
      description: "Explore opportunities to work together.",
      bg: "bg-[#EFEAEF]",
      illustration: <PartnerIllustration />,
    },
    {
      key: "support",
      title: "4. Support an Initiative",
      description: "Help strengthen projects serving the community.",
      bg: "bg-[#EAEFF2]",
      illustration: <SupportIllustration />,
    },
  ];

  return (
    <div id="opportunities" className="space-y-10">
      {/* 4 Ways Overview Grid (jump & expand on the same page) */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {overviewCards.map((card) => (
          <button
            key={card.key}
            type="button"
            onClick={() => openAndScrollTo(card.key)}
            className={`group flex flex-col justify-between rounded-2xl border border-gold/45 p-5 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-burgundy/50 hover:shadow-md ${card.bg}`}
          >
            <div>
              <div className="mb-3">{card.illustration}</div>
              <h2 className="font-serif text-xl font-semibold text-burgundy">
                {card.title}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-ink/85">
                {card.description}
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-burgundy group-hover:underline">
              <span>Expand Details</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </button>
        ))}
      </div>

      {/* Expandable Sections on the Same Page */}
      <div className="space-y-6">
        {/* SECTION 1: JOIN A PROGRAMME */}
        <section
          id="join-programme"
          className="scroll-mt-24 overflow-hidden rounded-2xl border border-gold/50 bg-ivory-soft shadow-sm"
        >
          <button
            type="button"
            onClick={() => toggleSection("join-programme")}
            aria-expanded={openSections["join-programme"]}
            className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-burgundy/5 sm:px-8"
          >
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-navy">
                Opportunity 01
              </p>
              <h3 className="mt-1 font-serif text-2xl font-semibold text-burgundy sm:text-3xl">
                Join a Programme
              </h3>
            </div>
            <ChevronDown
              className={`h-6 w-6 shrink-0 text-burgundy transition-transform duration-200 ${
                openSections["join-programme"] ? "rotate-180" : ""
              }`}
              aria-hidden="true"
            />
          </button>

          {openSections["join-programme"] && (
            <RevealOnMount y={8} duration={0.28}>
              <div className="border-t border-gold/30 px-6 py-6 sm:px-8 sm:py-8">
              <p className="max-w-3xl text-sm leading-relaxed text-ink/85 sm:text-base">
                Programmes are listed below in order of availability: active
                programmes first, followed by upcoming and planned initiatives.
              </p>

              <div className="mt-6 grid gap-5 md:grid-cols-3">
                {orderedProgrammes.map((prog) => (
                  <div
                    key={prog.slug}
                    className="flex flex-col justify-between rounded-xl border border-gold/40 bg-ivory p-5"
                  >
                    <div>
                      <StatusBadge status={prog.status} />
                      <h4 className="mt-3 font-serif text-xl font-semibold text-burgundy">
                        {prog.title}
                      </h4>
                      <p className="mt-2 text-xs leading-relaxed text-ink/85">
                        {prog.summary}
                      </p>
                    </div>
                    <div className="mt-5 flex flex-wrap gap-3 border-t border-gold/25 pt-4">
                      <Link
                        href={`/initiatives/${prog.slug}`}
                        className="text-xs font-bold text-burgundy underline decoration-gold underline-offset-4"
                      >
                        View Programme
                      </Link>
                      {prog.status === "Planned" ? (
                        <Link
                          href={`/contact?category=Programme+Enquiries&subject=${encodeURIComponent(
                            `Express Interest: ${prog.title}`
                          )}`}
                          className="text-xs font-bold text-navy hover:underline"
                        >
                          Express Interest →
                        </Link>
                      ) : (
                        <Link
                          href={`/contact?category=Programme+Enquiries&subject=${encodeURIComponent(
                            `Participate: ${prog.title}`
                          )}`}
                          className="text-xs font-bold text-navy hover:underline"
                        >
                          Enquire to Join →
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            </RevealOnMount>
          )}
        </section>

        {/* SECTION 2: VOLUNTEER */}
        <section
          id="volunteer"
          className="scroll-mt-24 overflow-hidden rounded-2xl border border-gold/50 bg-ivory-soft shadow-sm"
        >
          <button
            type="button"
            onClick={() => toggleSection("volunteer")}
            aria-expanded={openSections.volunteer}
            className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-burgundy/5 sm:px-8"
          >
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-navy">
                Opportunity 02
              </p>
              <h3 className="mt-1 font-serif text-2xl font-semibold text-burgundy sm:text-3xl">
                Volunteer with RSII
              </h3>
            </div>
            <ChevronDown
              className={`h-6 w-6 shrink-0 text-burgundy transition-transform duration-200 ${
                openSections.volunteer ? "rotate-180" : ""
              }`}
              aria-hidden="true"
            />
          </button>

          {openSections.volunteer && (
            <RevealOnMount y={8} duration={0.28}>
              <div className="border-t border-gold/30 px-6 py-6 sm:px-8 sm:py-8">
              <div className="grid gap-10 lg:grid-cols-12">
                <div className="space-y-5 lg:col-span-5">
                  <div>
                    <h4 className="font-serif text-2xl font-semibold text-burgundy">
                      Volunteer Departments
                    </h4>
                    <p className="mt-2 text-sm leading-relaxed text-ink/85">
                      Our volunteer pathway uses a two-stage process: submit an
                      initial expression of interest here (Stage 1), and suitable
                      applicants are contacted later for skills, experience, and
                      availability (Stage 2).
                    </p>
                  </div>

                  <div className="space-y-3">
                    {VOLUNTEER_DEPARTMENTS.map((dept) => (
                      <div
                        key={dept.name}
                        className="rounded-xl border border-gold/40 bg-ivory p-4"
                      >
                        <h5 className="font-serif text-lg font-semibold text-burgundy">
                          {dept.name}
                        </h5>
                        <p className="mt-1 text-xs leading-relaxed text-ink/85">
                          {dept.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-7">
                  <form
                    onSubmit={handleVolunteerSubmit}
                    noValidate
                    className="rounded-2xl border border-gold/45 bg-ivory p-6 sm:p-8"
                  >
                    <h4 className="font-serif text-2xl font-semibold text-burgundy">
                      Stage 1 — Express Volunteer Interest
                    </h4>
                    <p className="mt-1 text-xs text-muted">
                      Fields marked with * are required.
                    </p>

                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="vol-name"
                          className="block text-sm font-bold text-ink"
                        >
                          Full Name *
                        </label>
                        <input
                          id="vol-name"
                          type="text"
                          required
                          value={vName}
                          onChange={(e) => setVName(e.target.value)}
                          className="mt-1.5 w-full rounded-lg border border-burgundy/25 bg-ivory-soft px-3.5 py-2.5 text-sm text-ink"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="vol-email"
                          className="block text-sm font-bold text-ink"
                        >
                          Email Address *
                        </label>
                        <input
                          id="vol-email"
                          type="email"
                          required
                          value={vEmail}
                          onChange={(e) => setVEmail(e.target.value)}
                          className="mt-1.5 w-full rounded-lg border border-burgundy/25 bg-ivory-soft px-3.5 py-2.5 text-sm text-ink"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="vol-age"
                          className="block text-sm font-bold text-ink"
                        >
                          Age Range *
                        </label>
                        <select
                          id="vol-age"
                          required
                          value={vAge}
                          onChange={(e) => setVAge(e.target.value)}
                          className="mt-1.5 w-full rounded-lg border border-burgundy/25 bg-ivory-soft px-3.5 py-2.5 text-sm text-ink"
                        >
                          <option value="">Select age range</option>
                          {AGE_RANGES.map((range) => (
                            <option key={range} value={range}>
                              {range}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="vol-dept"
                          className="block text-sm font-bold text-ink"
                        >
                          Preferred Department *
                        </label>
                        <select
                          id="vol-dept"
                          required
                          value={vDept}
                          onChange={(e) => setVDept(e.target.value)}
                          className="mt-1.5 w-full rounded-lg border border-burgundy/25 bg-ivory-soft px-3.5 py-2.5 text-sm text-ink"
                        >
                          {VOLUNTEER_DEPARTMENTS.map((dept) => (
                            <option key={dept.name} value={dept.name}>
                              {dept.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Minor Safeguarding & Parental Consent Gate */}
                    {vAge === "Under 18" && (
                      <RevealOnMount y={8} duration={0.25}>
                        <div className="mt-5 space-y-4 rounded-xl border border-navy/30 bg-navy/5 p-4">
                        <div className="flex items-start gap-2.5 text-xs leading-relaxed text-navy">
                          <ShieldAlert
                            className="mt-0.5 h-4 w-4 shrink-0"
                            aria-hidden="true"
                          />
                          <p>
                            <strong>Safeguarding Requirement (Under 18):</strong>{" "}
                            Applicants under 18 cannot participate without
                            verified parent/guardian details, explicit consent,
                            and appropriate safeguarding supervision.
                          </p>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor="vol-guardian-name"
                              className="block text-xs font-bold text-navy"
                            >
                              Parent / Guardian Full Name *
                            </label>
                            <input
                              id="vol-guardian-name"
                              type="text"
                              required
                              value={vGuardianName}
                              onChange={(e) => setVGuardianName(e.target.value)}
                              className="mt-1 w-full rounded-lg border border-navy/30 bg-ivory-soft px-3 py-2 text-sm text-ink"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="vol-guardian-contact"
                              className="block text-xs font-bold text-navy"
                            >
                              Parent / Guardian Email or Phone *
                            </label>
                            <input
                              id="vol-guardian-contact"
                              type="text"
                              required
                              value={vGuardianContact}
                              onChange={(e) =>
                                setVGuardianContact(e.target.value)
                              }
                              className="mt-1 w-full rounded-lg border border-navy/30 bg-ivory-soft px-3 py-2 text-sm text-ink"
                            />
                          </div>
                        </div>

                        <label className="flex cursor-pointer items-start gap-2.5 text-xs text-navy">
                          <input
                            type="checkbox"
                            checked={vParentalConsent}
                            onChange={(e) =>
                              setVParentalConsent(e.target.checked)
                            }
                            className="mt-0.5 h-4 w-4 accent-navy"
                          />
                          <span>
                            I confirm that my parent or legal guardian is aware
                            of and consents to this Stage 1 volunteer enquiry.
                          </span>
                        </label>
                      </div>
                      </RevealOnMount>
                    )}

                    <div className="mt-4">
                      <label
                        htmlFor="vol-message"
                        className="block text-sm font-bold text-ink"
                      >
                        Short Message Explaining Your Interest *
                      </label>
                      <textarea
                        id="vol-message"
                        rows={4}
                        required
                        value={vMessage}
                        onChange={(e) => setVMessage(e.target.value)}
                        placeholder="Share briefly why you would like to volunteer with RSII..."
                        className="mt-1.5 w-full rounded-lg border border-burgundy/25 bg-ivory-soft px-3.5 py-2.5 text-sm text-ink"
                      />
                    </div>

                    {vFeedback && (
                      <div
                        role="status"
                        className={`mt-4 flex items-start gap-2.5 rounded-lg p-3.5 text-xs leading-relaxed ${
                          vStatus === "error"
                            ? "border border-red-700/30 bg-red-50 text-red-900"
                            : vStatus === "delivered"
                              ? "border border-emerald-700/30 bg-emerald-50 text-emerald-950"
                              : "border border-navy/30 bg-navy/5 text-navy"
                        }`}
                      >
                        {vStatus === "delivered" ? (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                        ) : (
                          <Info className="mt-0.5 h-4 w-4 shrink-0" />
                        )}
                        <p>{vFeedback}</p>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={vStatus === "submitting"}
                      className="mt-5 inline-flex items-center justify-center rounded-full bg-burgundy px-6 py-3 text-sm font-bold text-ivory transition-colors hover:bg-burgundy-dark disabled:opacity-60"
                    >
                      {vStatus === "submitting"
                        ? "Submitting..."
                        : "Submit Volunteer Interest"}
                    </button>
                  </form>
                </div>
              </div>
            </div>
            </RevealOnMount>
          )}
        </section>

        {/* SECTION 3: PARTNER WITH RSII */}
        <section
          id="partner"
          className="scroll-mt-24 overflow-hidden rounded-2xl border border-gold/50 bg-ivory-soft shadow-sm"
        >
          <button
            type="button"
            onClick={() => toggleSection("partner")}
            aria-expanded={openSections.partner}
            className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-burgundy/5 sm:px-8"
          >
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-navy">
                Opportunity 03
              </p>
              <h3 className="mt-1 font-serif text-2xl font-semibold text-burgundy sm:text-3xl">
                Partner with RSII
              </h3>
            </div>
            <ChevronDown
              className={`h-6 w-6 shrink-0 text-burgundy transition-transform duration-200 ${
                openSections.partner ? "rotate-180" : ""
              }`}
              aria-hidden="true"
            />
          </button>

          {openSections.partner && (
            <RevealOnMount y={8} duration={0.28}>
              <div className="border-t border-gold/30 px-6 py-6 sm:px-8 sm:py-8">
              <div className="grid gap-10 lg:grid-cols-12">
                <div className="space-y-4 lg:col-span-5">
                  <h4 className="font-serif text-2xl font-semibold text-burgundy">
                    Potential Partnership Categories
                  </h4>
                  <p className="text-sm leading-relaxed text-ink/85">
                    RSII welcomes Stage 1 collaboration enquiries from aligned
                    institutions and individuals. Listing these categories
                    reflects open areas for future collaboration rather than
                    claiming existing institutional partnerships.
                  </p>
                  <ul className="space-y-2.5 pt-2 text-sm text-ink">
                    {PARTNERSHIP_CATEGORIES.map((cat) => (
                      <li
                        key={cat}
                        className="flex items-center gap-2.5 rounded-lg border border-gold/35 bg-ivory px-3.5 py-2.5"
                      >
                        <span
                          className="h-2 w-2 rounded-full bg-burgundy"
                          aria-hidden="true"
                        />
                        <span>{cat}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="text-xs leading-relaxed text-muted">
                    <strong>Stage 2 — Further Discussion:</strong> No full formal
                    proposal is needed initially. After reviewing your enquiry,
                    RSII follows up to discuss objectives, resources,
                    responsibilities, and expected outcomes.
                  </p>
                </div>

                <div className="lg:col-span-7">
                  <form
                    onSubmit={handlePartnerSubmit}
                    noValidate
                    className="rounded-2xl border border-gold/45 bg-ivory p-6 sm:p-8"
                  >
                    <h4 className="font-serif text-2xl font-semibold text-burgundy">
                      Stage 1 — Initial Partnership Enquiry
                    </h4>
                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="part-org"
                          className="block text-sm font-bold text-ink"
                        >
                          Individual or Organisation Name *
                        </label>
                        <input
                          id="part-org"
                          type="text"
                          required
                          value={pOrg}
                          onChange={(e) => setPOrg(e.target.value)}
                          className="mt-1.5 w-full rounded-lg border border-burgundy/25 bg-ivory-soft px-3.5 py-2.5 text-sm text-ink"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="part-email"
                          className="block text-sm font-bold text-ink"
                        >
                          Email Address *
                        </label>
                        <input
                          id="part-email"
                          type="email"
                          required
                          value={pEmail}
                          onChange={(e) => setPEmail(e.target.value)}
                          className="mt-1.5 w-full rounded-lg border border-burgundy/25 bg-ivory-soft px-3.5 py-2.5 text-sm text-ink"
                        />
                      </div>
                    </div>

                    <div className="mt-4">
                      <label
                        htmlFor="part-type"
                        className="block text-sm font-bold text-ink"
                      >
                        Partnership Type *
                      </label>
                      <select
                        id="part-type"
                        value={pType}
                        onChange={(e) => setPType(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-burgundy/25 bg-ivory-soft px-3.5 py-2.5 text-sm text-ink"
                      >
                        {PARTNERSHIP_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="mt-4">
                      <label
                        htmlFor="part-summary"
                        className="block text-sm font-bold text-ink"
                      >
                        Brief Description of Proposed Collaboration *
                      </label>
                      <textarea
                        id="part-summary"
                        rows={4}
                        required
                        value={pSummary}
                        onChange={(e) => setPSummary(e.target.value)}
                        placeholder="Share the broad idea, community objective, or initiative you'd like to explore..."
                        className="mt-1.5 w-full rounded-lg border border-burgundy/25 bg-ivory-soft px-3.5 py-2.5 text-sm text-ink"
                      />
                    </div>

                    {pFeedback && (
                      <div
                        role="status"
                        className={`mt-4 flex items-start gap-2.5 rounded-lg p-3.5 text-xs leading-relaxed ${
                          pStatus === "error"
                            ? "border border-red-700/30 bg-red-50 text-red-900"
                            : pStatus === "delivered"
                              ? "border border-emerald-700/30 bg-emerald-50 text-emerald-950"
                              : "border border-navy/30 bg-navy/5 text-navy"
                        }`}
                      >
                        {pStatus === "delivered" ? (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                        ) : (
                          <Info className="mt-0.5 h-4 w-4 shrink-0" />
                        )}
                        <p>{pFeedback}</p>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={pStatus === "submitting"}
                      className="mt-5 inline-flex items-center justify-center rounded-full bg-burgundy px-6 py-3 text-sm font-bold text-ivory transition-colors hover:bg-burgundy-dark disabled:opacity-60"
                    >
                      {pStatus === "submitting"
                        ? "Submitting..."
                        : "Submit Partnership Enquiry"}
                    </button>
                  </form>
                </div>
              </div>
            </div>
            </RevealOnMount>
          )}
        </section>

        {/* SECTION 4: SUPPORT AN INITIATIVE */}
        <section
          id="support"
          className="scroll-mt-24 overflow-hidden rounded-2xl border border-gold/50 bg-ivory-soft shadow-sm"
        >
          <button
            type="button"
            onClick={() => toggleSection("support")}
            aria-expanded={openSections.support}
            className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-burgundy/5 sm:px-8"
          >
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-navy">
                Opportunity 04
              </p>
              <h3 className="mt-1 font-serif text-2xl font-semibold text-burgundy sm:text-3xl">
                Support an Initiative
              </h3>
            </div>
            <ChevronDown
              className={`h-6 w-6 shrink-0 text-burgundy transition-transform duration-200 ${
                openSections.support ? "rotate-180" : ""
              }`}
              aria-hidden="true"
            />
          </button>

          {openSections.support && (
            <RevealOnMount y={8} duration={0.28}>
              <div className="border-t border-gold/30 px-6 py-6 sm:px-8 sm:py-8">
              <p className="max-w-3xl text-sm leading-relaxed text-ink/85 sm:text-base">
                Choose an initiative to support. Dedicated Selar donation links
                are being finalised and tested prior to public launch; selecting
                any initiative below opens its designated support status on our
                Donate page.
              </p>

              <div className="mt-6 grid gap-5 md:grid-cols-3">
                <div className="flex flex-col justify-between rounded-xl border border-gold/40 bg-ivory p-5">
                  <div>
                    <StatusBadge status="Active" />
                    <h4 className="mt-3 font-serif text-xl font-semibold text-burgundy">
                      Friday Water Project
                    </h4>
                    <p className="mt-2 text-xs leading-relaxed text-ink/85">
                      Support access to clean drinking water in local community
                      spaces every Friday.
                    </p>
                  </div>
                  <Link
                    href="/donate?project=friday-water-project"
                    className="mt-5 inline-flex items-center justify-center rounded-full bg-burgundy px-5 py-2.5 text-xs font-bold text-ivory hover:bg-burgundy-dark"
                  >
                    Support This Initiative
                  </Link>
                </div>

                <div className="flex flex-col justify-between rounded-xl border border-gold/40 bg-ivory p-5">
                  <div>
                    <StatusBadge status="Active" />
                    <h4 className="mt-3 font-serif text-xl font-semibold text-burgundy">
                      Online Islamic Sessions &amp; Workshops
                    </h4>
                    <p className="mt-2 text-xs leading-relaxed text-ink/85">
                      Support accessible Islamic learning activities and
                      educational coordination.
                    </p>
                  </div>
                  <Link
                    href="/donate?project=general"
                    className="mt-5 inline-flex items-center justify-center rounded-full bg-burgundy px-5 py-2.5 text-xs font-bold text-ivory hover:bg-burgundy-dark"
                  >
                    Support via General Fund
                  </Link>
                </div>

                <div className="flex flex-col justify-between rounded-xl border border-gold/40 bg-ivory p-5">
                  <div>
                    <StatusBadge status="Planned" />
                    <h4 className="mt-3 font-serif text-xl font-semibold text-burgundy">
                      Leadership Programme &amp; Ramadan Relief
                    </h4>
                    <p className="mt-2 text-xs leading-relaxed text-ink/85">
                      Planned youth development and upcoming Ramadan water,
                      dates, and food support projects (subject to final
                      confirmation).
                    </p>
                  </div>
                  <Link
                    href="/donate?project=ramadan-food-support"
                    className="mt-5 inline-flex items-center justify-center rounded-full border border-burgundy bg-ivory-soft px-5 py-2.5 text-xs font-bold text-burgundy hover:bg-burgundy hover:text-ivory"
                  >
                    View Project Support Status
                  </Link>
                </div>
              </div>
            </div>
            </RevealOnMount>
          )}
        </section>
      </div>
    </div>
  );
}

