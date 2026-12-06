"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import { ensureGsapPlugins, gsap, RSII_EASE } from "@/lib/gsap";
import {
  NEWS_CATEGORIES,
  NEWS_UPDATES,
  type NewsCategory,
} from "@/data/rsii";
import { EditorialImage } from "@/components/EditorialImage";

const INITIAL_VISIBLE = 3;
const LOAD_STEP = 3;

export function NewsExplorer() {
  const [activeCategory, setActiveCategory] =
    useState<NewsCategory>("All Updates");
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);
  const gridRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    ensureGsapPlugins();

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const cards = grid.querySelectorAll("[data-news-card]");
      if (cards.length > 0) {
        gsap.from(cards, {
          y: 12,
          opacity: 0,
          duration: 0.42,
          stagger: 0.06,
          ease: RSII_EASE,
          clearProps: "transform,opacity",
        });
      }
    });

    return () => {
      mm.revert();
    };
  }, [activeCategory, visibleCount]);

  const featuredPrimary = NEWS_UPDATES[0];
  const featuredSecondary = NEWS_UPDATES.slice(1, 3);

  const filtered =
    activeCategory === "All Updates"
      ? NEWS_UPDATES
      : NEWS_UPDATES.filter((item) => item.category === activeCategory);

  const visibleItems = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;

  function selectCategory(cat: NewsCategory) {
    setActiveCategory(cat);
    setVisibleCount(INITIAL_VISIBLE);
  }

  return (
    <div className="space-y-16">
      {/* Layout A: Featured Updates (1 prominent + 2 smaller) */}
      <section aria-labelledby="featured-updates-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2
            id="featured-updates-heading"
            className="font-serif text-3xl font-semibold text-burgundy"
          >
            Featured Updates
          </h2>
          <span className="rounded-full border border-navy/20 bg-ivory-soft px-3 py-1 text-xs font-bold uppercase tracking-wider text-navy">
            Layout Preview — Verified Articles Pending
          </span>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Prominent featured update */}
          <article className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-burgundy/15 bg-ivory-soft p-6 shadow-sm">
            <div>
              <EditorialImage
                src={featuredPrimary.image}
                alt={featuredPrimary.imageAlt}
                caption=""
                aspectClass="aspect-[16/9]"
              />
              <div className="mt-5 flex flex-wrap items-center gap-3 text-xs">
                <span className="rounded-full bg-burgundy/10 px-3 py-1 font-bold text-burgundy">
                  {featuredPrimary.category}
                </span>
                <span className="font-medium text-muted">
                  {featuredPrimary.dateLabel}
                </span>
              </div>
              <h3 className="mt-3 font-serif text-2xl font-semibold text-burgundy sm:text-3xl">
                {featuredPrimary.headline}
              </h3>
              <p className="mt-3 text-base leading-relaxed text-ink/85">
                {featuredPrimary.preview}
              </p>
            </div>
            <div className="mt-5 border-t border-gold/30 pt-4">
              <Link
                href={`/news/${featuredPrimary.slug}`}
                className="inline-flex items-center gap-2 text-sm font-bold text-burgundy hover:underline"
              >
                <span>Read More</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </article>

          {/* Two smaller compact updates */}
          <div className="flex flex-col gap-6 lg:col-span-5">
            {featuredSecondary.map((item) => (
              <article
                key={item.slug}
                className="flex flex-1 flex-col justify-between rounded-2xl border border-burgundy/15 bg-ivory-soft p-6 shadow-sm"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold uppercase tracking-wider text-navy">
                      {item.category}
                    </span>
                    <span className="text-muted">{item.dateLabel}</span>
                  </div>
                  <h3 className="mt-2.5 font-serif text-xl font-semibold text-burgundy">
                    {item.headline}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink/85">
                    {item.preview}
                  </p>
                </div>
                <div className="mt-4 border-t border-gold/25 pt-3">
                  <Link
                    href={`/news/${item.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-burgundy hover:underline"
                  >
                    <span>Read More</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Categories & Main 3-Column Feed */}
      <section aria-labelledby="all-updates-heading">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <h2
            id="all-updates-heading"
            className="font-serif text-3xl font-semibold text-burgundy"
          >
            All News &amp; Updates
          </h2>
          <p className="text-sm text-muted">
            Showing {visibleItems.length} of {filtered.length} updates
          </p>
        </div>

        {/* Horizontal category filter buttons (wrapping cleanly on mobile) */}
        <div
          role="group"
          aria-label="Filter updates by category"
          className="mt-5 flex flex-wrap gap-2"
        >
          {NEWS_CATEGORIES.map((category) => {
            const active = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => selectCategory(category)}
                aria-pressed={active}
                className={`rounded-full px-4 py-2 text-xs font-bold tracking-wide transition-colors sm:text-sm ${
                  active
                    ? "bg-burgundy text-ivory shadow-sm"
                    : "border border-burgundy/25 bg-ivory-soft text-burgundy hover:border-burgundy"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* 3-column desktop grid */}
        {visibleItems.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-gold/45 bg-ivory-soft p-8 text-center text-sm text-muted">
            No updates are currently published in this category.
          </div>
        ) : (
          <div
            ref={gridRef}
            className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3"
          >
            {visibleItems.map((item) => (
              <article
                key={item.slug}
                data-news-card
                className="flex flex-col overflow-hidden rounded-2xl border border-burgundy/15 bg-ivory-soft shadow-sm"
              >
                <div className="p-4 pb-0">
                  <EditorialImage
                    src={item.image}
                    alt={item.imageAlt}
                    caption=""
                    aspectClass="aspect-[16/10]"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold uppercase tracking-wider text-navy">
                      {item.category}
                    </span>
                    <span className="text-muted">{item.dateLabel}</span>
                  </div>
                  <h3 className="mt-3 font-serif text-xl font-semibold text-burgundy">
                    {item.headline}
                  </h3>
                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-ink/85">
                    {item.preview}
                  </p>
                  <div className="mt-5 flex items-center justify-between border-t border-gold/25 pt-4">
                    <Link
                      href={`/news/${item.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-burgundy hover:underline"
                    >
                      <span>Read More</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    {item.isPlaceholder && (
                      <span className="text-[11px] font-bold uppercase tracking-wider text-muted">
                        Sample Draft
                      </span>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Load More button (hidden when no more items are available) */}
        {hasMore && (
          <div className="mt-10 text-center">
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + LOAD_STEP)}
              className="inline-flex items-center justify-center rounded-full border border-burgundy bg-ivory-soft px-7 py-3 text-sm font-bold text-burgundy transition-colors hover:bg-burgundy hover:text-ivory"
            >
              Load More Updates
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

