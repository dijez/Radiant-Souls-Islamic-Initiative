"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, X } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Logo } from "./Logo";
import { RevealOnMount } from "./motion/RevealOnMount";

const MAIN_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/initiatives", label: "Our Initiatives" },
  { href: "/news", label: "News & Updates" },
];

const MORE_LINKS = [
  {
    href: "/get-involved",
    label: "Get Involved",
    description: "Join programmes, volunteer, partner, or support a project",
  },
  {
    href: "/contact",
    label: "Contact Us",
    description: "Send an enquiry to the RSII team",
  },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Reset transient menus when Next.js 16 Activity hides the route or pathname changes
  useLayoutEffect(() => {
    return () => {
      setMoreOpen(false);
      setMobileOpen(false);
    };
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMoreOpen(false);
        setMobileOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onClickOutside);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, []);

  const isMoreActive =
    pathname.startsWith("/get-involved") || pathname.startsWith("/contact");

  return (
    <header
      className={`sticky top-0 z-40 border-b border-gold/40 bg-ivory/95 backdrop-blur-md transition-all duration-200 ${
        scrolled ? "py-2.5 shadow-sm" : "py-4"
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Logo compact={scrolled} />

        {/* Desktop navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {MAIN_LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-md px-3.5 py-2 text-sm font-bold tracking-wide transition-colors ${
                  active
                    ? "text-burgundy underline decoration-gold decoration-2 underline-offset-8"
                    : "text-ink/85 hover:bg-burgundy/5 hover:text-burgundy"
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          {/* More dropdown containing Get Involved & Contact Us */}
          <div className="relative" ref={moreRef}>
            <button
              type="button"
              onClick={() => setMoreOpen((prev) => !prev)}
              aria-expanded={moreOpen}
              aria-haspopup="menu"
              className={`inline-flex items-center gap-1 rounded-md px-3.5 py-2 text-sm font-bold tracking-wide transition-colors ${
                isMoreActive || moreOpen
                  ? "bg-burgundy/5 text-burgundy"
                  : "text-ink/85 hover:bg-burgundy/5 hover:text-burgundy"
              }`}
            >
              <span>More</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-200 ${
                  moreOpen ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </button>

            {moreOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-72 rounded-xl border border-gold/45 bg-ivory-soft p-2 shadow-xl"
              >
                <RevealOnMount y={-6} duration={0.18}>
                  {MORE_LINKS.map((item) => {
                    const active = pathname.startsWith(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        role="menuitem"
                        onClick={() => setMoreOpen(false)}
                        className={`block rounded-lg px-3.5 py-2.5 transition-colors ${
                          active
                            ? "bg-burgundy/10 text-burgundy"
                            : "hover:bg-burgundy/5"
                        }`}
                      >
                        <span className="block text-sm font-bold text-burgundy">
                          {item.label}
                        </span>
                        <span className="mt-0.5 block text-xs text-muted">
                          {item.description}
                        </span>
                      </Link>
                    );
                  })}
                </RevealOnMount>
              </div>
            )}
          </div>
        </nav>

        {/* Separate prominent Donate button + mobile trigger */}
        <div className="flex items-center gap-2.5">
          <Link
            href="/donate"
            className="inline-flex items-center justify-center rounded-full bg-burgundy px-5 py-2.5 text-sm font-bold tracking-wide text-ivory shadow-sm transition-all hover:bg-burgundy-dark focus-visible:outline-burgundy"
          >
            Donate
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-burgundy/20 text-burgundy hover:bg-burgundy/5 lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Compact accessible mobile menu */}
      {mobileOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="border-t border-gold/30 bg-ivory-soft px-4 py-4 shadow-md lg:hidden"
        >
          <RevealOnMount y={-6} duration={0.2}>
            <ul className="space-y-1">
              {MAIN_LINKS.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`block rounded-lg px-3 py-2.5 text-base font-bold ${
                        active
                          ? "bg-burgundy/10 text-burgundy"
                          : "text-ink hover:bg-burgundy/5"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}

              <li className="pt-2">
                <p className="px-3 pb-1 text-xs font-bold uppercase tracking-[0.18em] text-muted">
                  More
                </p>
                <ul className="space-y-1 pl-2">
                  {MORE_LINKS.map((item) => {
                    const active = pathname.startsWith(item.href);
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={() => setMobileOpen(false)}
                          className={`block rounded-lg px-3 py-2 text-base font-bold ${
                            active
                              ? "bg-burgundy/10 text-burgundy"
                              : "text-ink hover:bg-burgundy/5"
                          }`}
                        >
                          {item.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </li>
            </ul>
          </RevealOnMount>
        </nav>
      )}
    </header>
  );
}

