"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import {
  ensureGsapPlugins,
  gsap,
  RSII_DURATION,
  RSII_EASE,
  RSII_STAGGER,
  ScrollTrigger,
} from "@/lib/gsap";

type RevealDirection = "up" | "left" | "right";

interface RevealGroupProps {
  children: ReactNode;
  className?: string;
  direction?: RevealDirection;
  stagger?: number;
}

/**
 * Single-pass editorial scroll reveal wrapper.
 * Animates `[data-reveal]` children and `[data-reveal-rule]` gold rules once
 * on scroll, respects `prefers-reduced-motion`, and falls back to vertical
 * motion on smaller screens.
 */
export function RevealGroup({
  children,
  className = "",
  direction = "up",
  stagger = RSII_STAGGER,
}: RevealGroupProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    ensureGsapPlugins();

    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        isMobile: "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
      },
      (context) => {
        const isDesktop = Boolean(context.conditions?.isDesktop);
        const items = container.querySelectorAll("[data-reveal]");
        const rules = container.querySelectorAll("[data-reveal-rule]");

        const xOffset =
          isDesktop && direction === "left"
            ? -18
            : isDesktop && direction === "right"
              ? 18
              : 0;
        const yOffset = xOffset === 0 ? 15 : 0;

        if (items.length > 0) {
          gsap.from(items, {
            x: xOffset,
            y: yOffset,
            opacity: 0,
            duration: RSII_DURATION,
            stagger,
            ease: RSII_EASE,
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: container,
              start: "top 86%",
              once: true,
            },
          });
        }

        if (rules.length > 0) {
          gsap.from(rules, {
            scaleX: 0,
            transformOrigin: "left center",
            duration: 0.5,
            ease: RSII_EASE,
            clearProps: "transform",
            scrollTrigger: {
              trigger: container,
              start: "top 88%",
              once: true,
            },
          });
        }
      }
    );

    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      mm.revert();
    };
  }, [direction, stagger]);

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}

