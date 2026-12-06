import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let registered = false;

export const RSII_EASE = "power2.out";
export const RSII_DURATION = 0.58;
export const RSII_STAGGER = 0.08;

/**
 * Registers GSAP ScrollTrigger once on the client.
 * Safe to call inside useEffect / useLayoutEffect in any Client Component.
 */
export function ensureGsapPlugins() {
  if (typeof window === "undefined" || registered) return;
  gsap.registerPlugin(ScrollTrigger);
  registered = true;
}

export { gsap, ScrollTrigger };

