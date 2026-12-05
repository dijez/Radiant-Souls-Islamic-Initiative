import type { Metadata } from "next";
import Link from "next/link";
import { PendingNoticeBadge } from "@/components/StatusBadge";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Radiant Souls Islamic Initiative (RSII) collects, uses, stores, and protects personal information across website forms, newsletters, and Selar donations.",
};

const POLICY_SECTIONS = [
  {
    title: "1. Information We Collect",
    body: [
      "We only collect personal information that you voluntarily provide when interacting with our website, such as your full name, email address, optional phone number, enquiry details, volunteer age range and department preference, partnership details, or newsletter topic preferences.",
      "When you choose to make a donation, payment processing is handled through Selar. Selar may share limited transaction reference and donor confirmation details with RSII as supported by your checkout settings.",
    ],
  },
  {
    title: "2. How We Use Information",
    body: [
      "We use submitted information strictly to respond to enquiries, coordinate Stage 1 and Stage 2 volunteer applications, explore partnership proposals, reconcile donations with internal project records, and—once the email service is activated—send monthly newsletters to consenting subscribers.",
    ],
  },
  {
    title: "3. How We Store and Protect Information",
    body: [
      "We apply reasonable administrative and technical safeguards—including encrypted HTTPS transport, server-side input validation, and restricted access controls—to protect submitted information from unauthorised access, disclosure, or misuse.",
      "Note: Where an email delivery or newsletter integration is still in pre-launch configuration, forms do not store or silently transmit your data to unconfigured third-party services.",
    ],
  },
  {
    title: "4. Sharing of Information",
    body: [
      "RSII does not sell, rent, or trade personal information. Information is only shared with authorised RSII coordinators where needed to respond to your request, or with trusted infrastructure and payment providers (such as Selar for donations and configured email delivery providers) strictly to perform the requested service, or where required by applicable law.",
    ],
  },
  {
    title: "5. Cookies and Website Analytics",
    body: [
      "This website currently operates without third-party advertising trackers or behavioural analytics cookies. Essential technical functionality may use standard browser features required for navigation and form security. If privacy-respecting website analytics are introduced in the future, this policy will be updated accordingly.",
    ],
  },
  {
    title: "6. Newsletter Subscriptions and Unsubscribing",
    body: [
      "Monthly newsletter subscriptions require explicit opt-in consent and are only activated after RSII's official email service is configured. Every newsletter issue will include a straightforward unsubscribe mechanism so you can withdraw consent at any time.",
    ],
  },
  {
    title: "7. Children's and Young People's Privacy",
    body: [
      "RSII takes safeguarding seriously. Applicants under 18 who wish to volunteer or join youth activities must provide parent or legal guardian contact details and confirmed parental/guardian consent before any participation is considered. We do not publish identifying photos of minors or vulnerable beneficiaries without verified consent.",
    ],
  },
  {
    title: "8. Your Privacy Rights",
    body: [
      "You may request access to, correction of, or deletion of personal information you have submitted to RSII, or withdraw consent for communications at any time, subject to legal and financial recordkeeping obligations.",
    ],
  },
  {
    title: "9. Contacting Us About Privacy",
    body: [
      "If you have any questions or requests regarding your privacy or data protection, please reach out through our Contact Us page until RSII's dedicated privacy email address is published.",
    ],
  },
  {
    title: "10. Updates to This Policy",
    body: [
      "We may update this Privacy Policy as RSII's website services, email integrations, or legal requirements evolve. Any updates will be posted on this page with an updated review notice.",
    ],
  },
] as const;

export default function PrivacyPolicyPage() {
  return (
    <section className="bg-ivory py-14 sm:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-burgundy/80">
            Legal &amp; Data Protection
          </p>
          <PendingNoticeBadge label="Draft Policy — Review Pending Prior to Launch" />
        </div>

        <h1 className="mt-2 font-serif text-4xl font-semibold text-burgundy sm:text-5xl">
          Privacy Policy
        </h1>
        <div className="mt-4 h-0.5 w-16 bg-gold" aria-hidden="true" />
        <p className="mt-5 text-base leading-relaxed text-ink/85">
          This Privacy Policy explains how Radiant Souls Islamic Initiative
          (RSII) handles personal information across our website forms,
          volunteering and partnership enquiries, newsletter subscriptions, and
          donations processed via Selar.
        </p>

        <div className="mt-10 space-y-6">
          {POLICY_SECTIONS.map((section) => (
            <section
              key={section.title}
              className="rounded-2xl border border-gold/45 bg-ivory-soft p-6 sm:p-8"
            >
              <h2 className="font-serif text-2xl font-semibold text-burgundy">
                {section.title}
              </h2>
              <div className="mt-3 space-y-3 text-sm leading-relaxed text-ink/85 sm:text-base">
                {section.body.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-10 text-sm text-muted">
          Questions? Visit our{" "}
          <Link
            href="/contact"
            className="font-bold text-burgundy underline decoration-gold underline-offset-4"
          >
            Contact Us page
          </Link>
          .
        </div>
      </div>
    </section>
  );
}

