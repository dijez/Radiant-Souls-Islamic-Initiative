import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { EditorialImage } from "@/components/EditorialImage";
import { GetInvolvedClient } from "@/components/GetInvolvedClient";

export const metadata: Metadata = {
  title: "Get Involved",
  description:
    "Join a programme, volunteer, partner with RSII, or support an initiative at Radiant Souls Islamic Initiative.",
};

export default function GetInvolvedPage() {
  return (
    <>
      {/* 8.1 Welcoming Hero */}
      <section className="bg-ivory py-14 sm:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-burgundy/80">
              Participate
            </p>
            <h1 className="mt-2 font-serif text-4xl font-semibold text-burgundy sm:text-5xl">
              Be Part of Something Meaningful.
            </h1>
            <div className="mt-4 h-0.5 w-16 bg-gold" aria-hidden="true" />
            <p className="mt-5 text-base leading-relaxed text-ink/85 sm:text-lg">
              “Every act of service, every contribution and every opportunity to
              learn can make a difference. Join Radiant Souls Islamic Initiative
              as we work to nurture faith, inspire growth and serve our
              communities.”
            </p>
            <div className="mt-7">
              <a
                href="#opportunities"
                className="inline-flex items-center gap-2 rounded-full bg-burgundy px-6 py-3 text-sm font-bold text-ivory shadow-sm transition-colors hover:bg-burgundy-dark"
              >
                <span>Explore Opportunities</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
          <div className="lg:col-span-6">
            <EditorialImage
              src="/images/pillar-humanitarian.jpg"
              alt="Illustrative community volunteering and support artwork"
              aspectClass="aspect-[4/3]"
              preload
            />
          </div>
        </div>
      </section>

      {/* 8.2 - 8.7 Four Expandable Ways to Get Involved */}
      <section className="border-t border-gold/30 bg-ivory py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <GetInvolvedClient />
        </div>
      </section>

      {/* 8.8 Combined Closing Section */}
      <section className="dark-surface bg-burgundy py-16 text-ivory sm:py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="font-serif text-3xl font-semibold text-ivory sm:text-4xl">
            Together, We Can Make a Difference.
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-ivory/85">
            “Every contribution matters. Whether through your time, skills,
            partnership or generosity, you can be part of the work of nurturing
            faith, inspiring growth and serving communities.”
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/donate"
              className="inline-flex items-center gap-2 rounded-full bg-gold px-7 py-3 text-sm font-bold text-burgundy-dark transition-colors hover:bg-ivory"
            >
              <span>Donate to RSII</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/initiatives"
              className="inline-flex items-center gap-2 rounded-full border border-gold/60 px-7 py-3 text-sm font-bold text-ivory transition-colors hover:bg-ivory/10"
            >
              <span>Explore Initiatives</span>
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-full border border-ivory/40 px-7 py-3 text-sm font-bold text-ivory transition-colors hover:bg-ivory/10"
            >
              <span>Contact Us</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

