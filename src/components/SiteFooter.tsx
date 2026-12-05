import Link from "next/link";
import { Logo } from "./Logo";
import { RSII_ORG } from "@/data/rsii";

export function SiteFooter() {
  return (
    <footer className="dark-surface bg-burgundy-dark text-ivory">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Organisation Identity */}
          <div className="space-y-4">
            <Logo variant="dark-bg" compact />
            <p className="text-sm leading-relaxed text-ivory/80">
              A non-profit, non-political organisation focused on Islamic
              education, youth development, and community service.
            </p>
            <p className="font-serif text-base italic text-gold">
              {RSII_ORG.statement}
            </p>
          </div>

          {/* Column 2: Explore */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-gold">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/"
                  className="text-ivory/85 transition-colors hover:text-gold"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="text-ivory/85 transition-colors hover:text-gold"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  href="/initiatives"
                  className="text-ivory/85 transition-colors hover:text-gold"
                >
                  Our Initiatives
                </Link>
              </li>
              <li>
                <Link
                  href="/news"
                  className="text-ivory/85 transition-colors hover:text-gold"
                >
                  News &amp; Updates
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Get Involved */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-gold">
              Get Involved
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/get-involved"
                  className="text-ivory/85 transition-colors hover:text-gold"
                >
                  Get Involved
                </Link>
              </li>
              <li>
                <Link
                  href="/get-involved#volunteer"
                  className="text-ivory/85 transition-colors hover:text-gold"
                >
                  Volunteer
                </Link>
              </li>
              <li>
                <Link
                  href="/get-involved#partner"
                  className="text-ivory/85 transition-colors hover:text-gold"
                >
                  Partner with RSII
                </Link>
              </li>
              <li>
                <Link
                  href="/donate"
                  className="inline-flex items-center font-bold text-gold transition-colors hover:text-ivory"
                >
                  Donate
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact & Follow */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-gold">
              Contact &amp; Follow
            </h3>
            <div className="mt-4 space-y-3 text-sm text-ivory/80">
              <p>
                Official email, WhatsApp, and social media channels are
                currently awaiting final configuration and Founder confirmation
                prior to launch.
              </p>
              <p>
                <Link
                  href="/contact"
                  className="inline-flex items-center font-bold text-gold underline decoration-gold/50 underline-offset-4 hover:text-ivory"
                >
                  Send an Enquiry Online →
                </Link>
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-gold/20 pt-8 flex flex-col gap-4 text-xs text-ivory/75 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © 2026 Radiant Souls Islamic Initiative (RSII). Motto:{" "}
            {RSII_ORG.motto}
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/governance" className="hover:text-gold">
              Governance
            </Link>
            <Link href="/privacy-policy" className="hover:text-gold">
              Privacy Policy
            </Link>
            <Link href="/terms-of-use" className="hover:text-gold">
              Terms of Use
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

