"use client";

import { useEffect, useRef, type ReactNode } from "react";
import {
  gsap,
  motionAllowed,
  presetFor,
  registerGsap,
  type RevealVariant,
} from "@/lib/animations";
import { wedding } from "@/lib/wedding-config";

interface Props {
  children: ReactNode;
  /** JSON animation name (fadeUp, fadeIn, scaleIn, cinematicReveal, ...) */
  animation?: string;
  variant?: RevealVariant;
  delay?: number;
  /** When > 0, children marked data-reveal-item animate one after another. */
  stagger?: number;
  className?: string;
}

const variantToName: Record<RevealVariant, string> = {
  fadeUp: "fadeUp",
  fadeIn: "fadeIn",
  scaleIn: "scaleIn",
  mask: "cinematicReveal",
};

export default function Reveal({
  children,
  animation,
  variant,
  delay = 0,
  stagger = 0,
  className = "",
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const staggered = stagger > 0;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const targets: Element[] = staggered
      ? Array.from(el.querySelectorAll("[data-reveal-item]"))
      : [el];

    if (!motionAllowed() || animation === "none") {
      gsap.set(targets, { opacity: 1 });
      return;
    }

    registerGsap();
    const preset = presetFor(variant ? variantToName[variant] : animation);
    const ctx = gsap.context(() => {
      gsap.fromTo(targets, preset.from, {
        ...preset.to,
        duration: wedding.animations.revealDuration ?? 1,
        delay,
        stagger,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
      });
    }, el);

    return () => ctx.revert();
  }, [animation, variant, delay, stagger, staggered]);

  return (
    <div ref={ref} className={`${staggered ? "" : "js-reveal"} ${className}`}>
      {children}
    </div>
  );
}
