import type { Metadata } from "next";
import { Suspense } from "react";
import { Globe, Mail, MapPin, MessageCircle } from "lucide-react";
import { RSII_ORG } from "@/data/rsii";
import { ContactForm } from "@/components/ContactForm";
import { PendingNoticeBadge } from "@/components/StatusBadge";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Get in touch with Radiant Souls Islamic Initiative (RSII) for general, programme, volunteering, partnership, donation, or media enquiries.",
};

export default function ContactPage() {
  return (
    <section className="bg-ivory py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* 10.1 Introduction */}
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-burgundy/80">
            Contact Us
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-burgundy sm:text-5xl">
            Get in Touch with Radiant Souls.
          </h1>
          <div className="mt-4 h-0.5 w-16 bg-gold" aria-hidden="true" />
          <p className="mt-5 text-base leading-relaxed text-ink/85 sm:text-lg">
            “Whether you have a question, would like to participate in our
            programmes, explore a partnership or support our work, we&apos;d be
            glad to hear from you.”
          </p>
        </div>

        {/* 10.2 Two-column desktop layout; mobile stacks Contact Information first */}
        <div className="mt-12 grid gap-10 lg:grid-cols-12">
          {/* Left column: Contact Information */}
          <aside className="space-y-5 lg:col-span-5">
            <div className="rounded-2xl border border-gold/50 bg-ivory-soft p-6 shadow-sm sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-serif text-2xl font-semibold text-burgundy">
                  Contact Information
                </h2>
                <PendingNoticeBadge label="Channels Awaiting Confirmation" />
              </div>

              <p className="mt-3 text-sm leading-relaxed text-muted">
                Per RSII&apos;s verification policy, proposed domain email,
                WhatsApp, social accounts, and physical address will only be
                published here once officially configured and approved.
              </p>

              <dl className="mt-6 space-y-5 text-sm">
                <div className="flex items-start gap-3">
                  <Mail
                    className="mt-0.5 h-5 w-5 shrink-0 text-burgundy"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="font-bold text-ink">Official Email</dt>
                    <dd className="text-muted">
                      {RSII_ORG.pendingContacts.proposedEmail}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MessageCircle
                    className="mt-0.5 h-5 w-5 shrink-0 text-burgundy"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="font-bold text-ink">WhatsApp</dt>
                    <dd className="text-muted">
                      {RSII_ORG.pendingContacts.whatsappStatus}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Globe
                    className="mt-0.5 h-5 w-5 shrink-0 text-burgundy"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="font-bold text-ink">Social Media</dt>
                    <dd className="text-muted">
                      {RSII_ORG.pendingContacts.socialStatus}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin
                    className="mt-0.5 h-5 w-5 shrink-0 text-burgundy"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="font-bold text-ink">Location</dt>
                    <dd className="text-muted">
                      {RSII_ORG.pendingContacts.addressStatus}
                    </dd>
                  </div>
                </div>
              </dl>
            </div>
          </aside>

          {/* Right column: Send an Enquiry */}
          <div className="lg:col-span-7">
            <Suspense
              fallback={
                <div className="rounded-2xl border border-gold/40 bg-ivory-soft p-8 text-sm text-muted">
                  Loading enquiry form...
                </div>
              }
            >
              <ContactForm />
            </Suspense>
          </div>
        </div>
      </div>
    </section>
  );
}

