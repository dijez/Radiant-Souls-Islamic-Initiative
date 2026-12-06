"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { ensureGsapPlugins, gsap, RSII_DURATION, RSII_EASE } from "@/lib/gsap";

interface HeroMotionProps {
  children: ReactNode;
  className?: string;
}

/**
 * Lightweight mount timeline for hero/intro sections.
 * Respects prefers-reduced-motion and cleans up on Next.js Activity hide.
 */
export function HeroMotion({ children, className = "" }: HeroMotionProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    ensureGsapPlugins();

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const items = root.querySelectorAll("[data-hero-item]");
      const media = root.querySelectorAll("[data-hero-media]");

      const tl = gsap.timeline({ defaults: { ease: RSII_EASE } });

      if (items.length > 0) {
        tl.from(items, {
          y: 14,
          opacity: 0,
          duration: RSII_DURATION,
          stagger: 0.07,
          clearProps: "transform,opacity",
        });
      }

      if (media.length > 0) {
        tl.from(
          media,
          {
            scale: 0.985,
            opacity: 0,
            duration: 0.65,
            clearProps: "transform,opacity",
          },
          items.length > 0 ? "<0.1" : 0
        );
      }
    });

    return () => {
      mm.revert();
    };
  }, []);

  return (
    <div ref={rootRef} className={className}>
      {children}
    </div>
  );
}

