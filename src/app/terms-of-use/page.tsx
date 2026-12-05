import type { Metadata } from "next";
import Link from "next/link";
import { PendingNoticeBadge } from "@/components/StatusBadge";

export const metadata: Metadata = {
  title: "Terms of Use",
  description:
    "Terms governing use of the Radiant Souls Islamic Initiative (RSII) website, content, and donation links via Selar.",
};

const TERMS_SECTIONS = [
  {
    title: "1. Acceptance of Terms",
    body: [
      "By accessing or using the Radiant Souls Islamic Initiative (RSII) website, you agree to comply with these Terms of Use and all applicable laws. If you do not agree with these terms, please refrain from using the website.",
    ],
  },
  {
    title: "2. Use of the Website",
    body: [
      "This website is provided to share information about RSII's mission, initiatives, news, educational reflections, participation opportunities, and donation channels. You may use the site only for lawful, respectful, and non-commercial informational or participation purposes.",
    ],
  },
  {
    title: "3. User Responsibilities",
    body: [
      "When submitting enquiries, volunteer applications, partnership proposals, or newsletter forms, you agree to provide truthful, accurate information and not to submit unlawful, misleading, abusive, or automated spam content.",
    ],
  },
  {
    title: "4. Donations and Payments",
    body: [
      "Online donations are processed through Selar, an external third-party payment platform selected by RSII. By initiating a donation, you are also subject to Selar's applicable payment terms and processing fees.",
      "General donations support RSII's broader charitable objectives, while restricted project donations are designated for the selected project subject to approved organisational governance and project terms. A donation is only considered successful once confirmed by Selar.",
    ],
  },
  {
    title: "5. Intellectual Property and Content Ownership",
    body: [
      "Unless otherwise stated, text, editorial materials, illustrations, branding elements, and layouts published on this website belong to Radiant Souls Islamic Initiative (RSII) or are used with permission. You may view and share links for personal, non-commercial awareness, provided content is not altered or misrepresented.",
    ],
  },
  {
    title: "6. Accuracy of Information",
    body: [
      "RSII strives to keep programme statuses (Active, Upcoming, Planned), project descriptions, and updates accurate and current. Certain pre-launch sections—such as draft news layout previews, working accountability wording, and unconfirmed schedules—are explicitly labelled as pending verification.",
    ],
  },
  {
    title: "7. External Links and Third-Party Services",
    body: [
      "This website may link to external services, including Selar for donation checkout and future official social or communication platforms. RSII is not responsible for the availability, security, or privacy practices of external third-party websites.",
    ],
  },
  {
    title: "8. Limitation of Liability",
    body: [
      "To the extent permitted by law, RSII provides this website on an 'as is' and 'as available' basis and is not liable for indirect or consequential losses arising from temporary unavailability, technical interruptions, or third-party payment platform outages.",
    ],
  },
  {
    title: "9. Changes to the Website and Terms",
    body: [
      "RSII may update, modify, or discontinue website features, programme pages, or these Terms of Use at any time. Continued use of the website after changes are published constitutes acceptance of the updated terms.",
    ],
  },
  {
    title: "10. Contact Information",
    body: [
      "For questions regarding these Terms of Use, please reach RSII via our Contact Us page until official domain email addresses are finalised.",
    ],
  },
] as const;

export default function TermsOfUsePage() {
  return (
    <section className="bg-ivory py-14 sm:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-burgundy/80">
            Website Terms
          </p>
          <PendingNoticeBadge label="Draft Terms — Review Pending Prior to Launch" />
        </div>

        <h1 className="mt-2 font-serif text-4xl font-semibold text-burgundy sm:text-5xl">
          Terms of Use
        </h1>
        <div className="mt-4 h-0.5 w-16 bg-gold" aria-hidden="true" />
        <p className="mt-5 text-base leading-relaxed text-ink/85">
          These Terms of Use govern your access to and use of the Radiant Souls
          Islamic Initiative (RSII) website and related third-party services
          including Selar.
        </p>

        <div className="mt-10 space-y-6">
          {TERMS_SECTIONS.map((section) => (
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
          See also our{" "}
          <Link
            href="/privacy-policy"
            className="font-bold text-burgundy underline decoration-gold underline-offset-4"
          >
            Privacy Policy
          </Link>{" "}
          and{" "}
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

