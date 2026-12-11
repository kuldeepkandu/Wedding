import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { wedding } from "./wedding-config";

let registered = false;

export function registerGsap(): void {
  if (typeof window === "undefined" || registered) return;
  gsap.registerPlugin(ScrollTrigger);
  // Avoid jitter from the mobile URL bar showing/hiding.
  ScrollTrigger.config({ ignoreMobileResize: true });
  registered = true;
}

/** False when animations are disabled in JSON or the visitor prefers reduced motion. */
export function motionAllowed(): boolean {
  if (typeof window === "undefined") return false;
  const a = wedding.animations;
  if (a.enabled === false) return false;
  if (
    a.reducedMotionSupport !== false &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return false;
  }
  return true;
}

export type RevealVariant = "fadeUp" | "fadeIn" | "scaleIn" | "mask";

interface Preset {
  from: gsap.TweenVars;
  to: gsap.TweenVars;
}

const presets: Record<RevealVariant, Preset> = {
  fadeUp: { from: { opacity: 0, y: 40 }, to: { opacity: 1, y: 0 } },
  fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } },
  scaleIn: {
    from: { opacity: 0, scale: 0.92 },
    to: { opacity: 1, scale: 1 },
  },
  mask: {
    from: { opacity: 1, clipPath: "inset(0 0 100% 0)", scale: 1.08 },
    to: { opacity: 1, clipPath: "inset(0 0 0% 0)", scale: 1 },
  },
};

/** Maps JSON animation names to a reveal preset. */
export function presetFor(name?: string): Preset {
  switch (name) {
    case "fadeIn":
      return presets.fadeIn;
    case "scaleIn":
      return presets.scaleIn;
    case "cinematicReveal":
    case "mask":
      return presets.mask;
    default:
      return presets.fadeUp;
  }
}

export function variantFromName(name?: string): RevealVariant {
  switch (name) {
    case "fadeIn":
      return "fadeIn";
    case "scaleIn":
      return "scaleIn";
    case "cinematicReveal":
      return "mask";
    default:
      return "fadeUp";
  }
}

export { gsap, ScrollTrigger };
