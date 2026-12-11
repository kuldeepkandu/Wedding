"use client";

import { useEffect, useRef } from "react";
import { ChevronDown } from "lucide-react";
import type { HeroSection as HeroConfig } from "@/types/wedding";
import { gsap, motionAllowed, registerGsap } from "@/lib/animations";
import { fill, hasCover } from "@/lib/wedding-config";
import ParallaxImage from "@/components/animations/ParallaxImage";
import { useInvitation } from "@/components/common/InvitationContext";
import Media from "@/components/common/Media";
import DecorationLayer from "@/components/common/DecorationLayer";

export default function HeroSection({ section }: { section: HeroConfig }) {
  const { revealed } = useInvitation();
  const root = useRef<HTMLElement>(null);
  const titleParts = fill(section.title).split(" & ");

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const items = el.querySelectorAll("[data-hero-item]");

    if (!motionAllowed()) {
      gsap.set(items, { opacity: 1 });
      return;
    }
    // Keep the entrance on hold until the cover has been opened.
    if (!revealed) return;

    registerGsap();
    const ctx = gsap.context(() => {
      gsap
        .timeline({ delay: hasCover() ? 0.35 : 0.2 })
        .fromTo(
          items,
          { opacity: 0, y: 50 },
          { opacity: 1, y: 0, duration: 1.2, stagger: 0.2, ease: "power3.out" },
        );
    }, el);
    return () => ctx.revert();
  }, [revealed]);

  return (
    <section
      ref={root}
      id={section.id}
      className={`section-divider-bottom hero-section-divider relative flex min-h-[100svh] items-start justify-center overflow-hidden text-center text-primary ${section.className ?? ""}`}
    >
      <DecorationLayer decorations={section.decorations} />
      {section.backgroundImage && (
        <div className={`absolute inset-0 ${section.mobileBackgroundImage ? "hidden sm:block" : ""}`}>
          <ParallaxImage
            src={section.backgroundImage}
            depth={0.15}
            className={`hero-banner-background h-full w-full ${revealed ? "is-revealed" : ""}`}
          />
        </div>
      )}
      {section.mobileBackgroundImage && (
        <div className="absolute inset-0 sm:hidden">
          <ParallaxImage src={section.mobileBackgroundImage} depth={0.15} className="h-full w-full" />
        </div>
      )}
      <div className="hero-section-content relative z-10 w-full px-6">
        {section.emblem && (
          <div data-hero-item className="js-reveal relative mx-auto mb-3 h-[min(10vh,5rem)] w-20">
            <Media src={section.emblem} alt="" sizes="80px" className="object-contain" />
          </div>
        )}
        {section.eyebrow && (
          <p
            data-hero-item
            className="hero-eyebrow js-reveal mb-[min(3vh,1.5rem)] text-xs font-semibold tracking-[0.3em] uppercase sm:text-base"
          >
            <span className="hero-eyebrow-text">{fill(section.eyebrow)}</span>
          </p>
        )}
        <div className="hero-title-hanging">
          <h1
            data-hero-item
            className="js-reveal hero-title font-heading leading-[1.05]"
          >
            {titleParts.length === 2 ? (
              <>
                <span className="block">{titleParts[0]}</span>
                <span className="my-[min(1.5vh,0.75rem)] block text-[clamp(1.25rem,3.5vh,2.2rem)] text-secondary">&amp;</span>
                <span className="block">{titleParts[1]}</span>
              </>
            ) : fill(section.title)}
          </h1>
        </div>
        {section.subtitle && (
          <p
            data-hero-item
            className="js-reveal mt-6 text-sm tracking-[0.2em] uppercase sm:text-base"
          >
            {fill(section.subtitle)}
          </p>
        )}
      </div>

      {section.scrollLabel && (
        <div
          data-hero-item
          className="hero-section-scroll-hint js-reveal animate-scroll-cue absolute z-10 rounded-full bg-surface/75 px-4 py-2 flex flex-col items-center gap-1 text-[0.65rem] font-semibold tracking-[0.35em] text-ink uppercase"
        >
          {section.scrollLabel}
          <ChevronDown size={18} className="text-secondary" />
        </div>
      )}
    </section>
  );
}
