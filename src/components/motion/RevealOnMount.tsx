"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { ensureGsapPlugins, gsap, RSII_EASE } from "@/lib/gsap";

interface RevealOnMountProps {
  children: ReactNode;
  y?: number;
  duration?: number;
  className?: string;
}

/**
 * Lightweight single-element entrance for dropdowns, expanded panels,
 * and conditional form blocks.
 */
export function RevealOnMount({
  children,
  y = 10,
  duration = 0.24,
  className = "",
}: RevealOnMountProps) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    ensureGsapPlugins();

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(el, {
        y,
        opacity: 0,
        duration,
        ease: RSII_EASE,
        clearProps: "transform,opacity",
      });
    });

    return () => {
      mm.revert();
    };
  }, [y, duration]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

