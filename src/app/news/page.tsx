import type { Metadata } from "next";
import { NEWS_UPDATES } from "@/data/rsii";
import { EditorialImage } from "@/components/EditorialImage";
import { NewsExplorer } from "@/components/NewsExplorer";

export const metadata: Metadata = {
  title: "News & Updates",
  description:
    "Organisational announcements, events, programme updates, and community project news from Radiant Souls Islamic Initiative (RSII).",
};

export default function NewsPage() {
  const hasPlaceholders = NEWS_UPDATES.some((n) => n.isPlaceholder);

  return (
    <div className="bg-lavender py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* 7.1 Introduction (Lavender Grey #EAE7EB) */}
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-burgundy/80">
              News &amp; Updates
            </p>
            <h1 className="mt-2 font-serif text-4xl font-semibold text-burgundy sm:text-5xl">
              What&apos;s Happening at RSII?
            </h1>
            <div className="mt-4 h-0.5 w-16 bg-gold" aria-hidden="true" />
            <p className="mt-5 text-base leading-relaxed text-ink/85 sm:text-lg">
              Follow verified announcements, programme updates, community
              projects, and event notices from Radiant Souls Islamic Initiative.
              This section remains separate from our Media &amp; Reflections
              readings.
            </p>
            {hasPlaceholders && (
              <p className="mt-4 rounded-xl border border-navy/25 bg-ivory-soft p-4 text-xs leading-relaxed text-navy">
                <strong>Transparency Note:</strong> Items marked{" "}
                <em>Sample Draft</em> below demonstrate the approved layout and
                filtering behaviour until verified RSII articles and confirmed
                publication dates are approved for release.
              </p>
            )}
          </div>
          <div className="lg:col-span-6">
            <EditorialImage
              src="/images/pillar-humanitarian.jpg"
              alt="Illustrative community activity artwork — verified RSII photography pending"
              aspectClass="aspect-[16/10]"
              preload
            />
          </div>
        </div>

        <div className="mt-14">
          <NewsExplorer />
        </div>
      </div>
    </div>
  );
}

