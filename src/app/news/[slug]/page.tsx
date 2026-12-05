import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { NEWS_UPDATES } from "@/data/rsii";
import { EditorialImage } from "@/components/EditorialImage";
import { PendingNoticeBadge } from "@/components/StatusBadge";

export function generateStaticParams() {
  return NEWS_UPDATES.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = NEWS_UPDATES.find((item) => item.slug === slug);
  if (!article) return { title: "Update Not Found" };
  return {
    title: article.headline,
    description: article.preview,
  };
}

export default async function NewsDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = NEWS_UPDATES.find((item) => item.slug === slug);

  if (!article) {
    notFound();
  }

  return (
    <article className="bg-lavender py-12 sm:py-16">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/news"
          className="inline-flex items-center gap-2 text-sm font-bold text-burgundy hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to News &amp; Updates</span>
        </Link>

        <div className="mt-8 rounded-2xl border border-burgundy/15 bg-ivory-soft p-6 shadow-sm sm:p-10">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="rounded-full bg-burgundy/10 px-3 py-1 font-bold text-burgundy">
              {article.category}
            </span>
            <span className="font-medium text-muted">{article.dateLabel}</span>
            {article.isPlaceholder && (
              <PendingNoticeBadge label="Sample Draft Layout" />
            )}
          </div>

          <h1 className="mt-4 font-serif text-3xl font-semibold text-burgundy sm:text-4xl">
            {article.headline}
          </h1>

          <div className="mt-6">
            <EditorialImage
              src={article.image}
              alt={article.imageAlt}
              aspectClass="aspect-[16/9]"
              preload
            />
          </div>

          <div className="mt-8 space-y-4 text-base leading-relaxed text-ink/90">
            {article.body.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}

