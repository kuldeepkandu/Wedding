"use client";

import { useEffect, useRef } from "react";
import type { BlessingSection as BlessingConfig } from "@/types/wedding";
import { gsap, motionAllowed, registerGsap } from "@/lib/animations";
import { fill, sectionStyle } from "@/lib/wedding-config";
import Media from "@/components/common/Media";
import Ornament from "@/components/common/Ornament";
import DecorationLayer from "@/components/common/DecorationLayer";

export default function BlessingSection({ section }: { section: BlessingConfig }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = root.current;
    if (!element || !motionAllowed()) return;

    const frame = element.querySelector<HTMLElement>('[data-decoration="invitation-scroll-frame"]');
    const content = element.querySelector<HTMLElement>("[data-scroll-content]");
    if (!frame || !content) return;

    registerGsap();
    const context = gsap.context(() => {
      const reveal = gsap.timeline({
        scrollTrigger: {
          trigger: element,
          start: "top 88%",
          end: "top 22%",
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });

      reveal.fromTo(
        frame,
        {
          clipPath: "inset(0 0 92% 0)",
          scaleY: 0.16,
          opacity: 0.72,
          transformOrigin: "top center",
        },
        {
          clipPath: "inset(0 0 0% 0)",
          scaleY: 1,
          scale: 1,
          opacity: 1,
          ease: "none",
        },
        0,
      );

      reveal.fromTo(
        content,
        { clipPath: "inset(0 0 100% 0)", opacity: 0 },
        {
          clipPath: "inset(0 0 0% 0)",
          opacity: 1,
          ease: "none",
        },
        0,
      );
    }, element);

    return () => context.revert();
  }, []);

  return (
    <section
      ref={root}
      id={section.id}
      style={sectionStyle(section)}
      className={`section-divider-both invitation-section-spacing paper relative isolate flex min-h-[max(100svh,830px)] items-center justify-center overflow-hidden px-5 sm:min-h-[1093px] sm:px-8 ${section.className ?? ""}`}
    >
      <DecorationLayer decorations={section.decorations} />
      <div
        data-scroll-content
        className="relative z-10 mx-auto w-[min(78vw,430px)] text-center"
      >
        {section.emblem && (
          <div className="mx-auto mb-3 w-[min(34vw,150px)] sm:mb-6 sm:w-44">
            <Media
              src={section.emblem}
              alt={section.emblemAlt ?? ""}
              width={200}
              height={200}
              className="h-auto w-full drop-shadow-lg"
            />
          </div>
        )}

        {section.title && (
          <h3 className="font-deva mb-4 text-2xl text-primary">
            {fill(section.title)}
          </h3>
        )}

        {section.shloka && section.shloka.length > 0 && (
          <p
            lang="sa"
            className="font-body mb-4 text-[clamp(0.72rem,2.4vw,0.95rem)] leading-[1.55] text-primary sm:mb-7 sm:text-base sm:leading-relaxed"
          >
            {section.shloka.map((line, i) => (
              <span key={i} className="block">
                {line}
              </span>
            ))}
          </p>
        )}

        <div className="mb-3 sm:mb-6">
          <Ornament />
        </div>

        {section.hostLine && (
          <p className="mx-auto mt-1 max-w-[94%] text-[clamp(0.88rem,3.1vw,1.35rem)] leading-[1.28] font-semibold text-ink sm:mt-5 sm:max-w-none sm:text-2xl sm:leading-normal">
            {fill(section.hostLine)}
          </p>
        )}
        {section.invitationText && (
          <p className="mx-auto mt-2 max-w-[88%] font-heading text-[clamp(0.68rem,2vw,0.95rem)] leading-[1.35] text-muted italic sm:mt-3 sm:max-w-sm sm:text-base">
            {fill(section.invitationText)}
          </p>
        )}
        {section.coupleLine && (
          <h3 className="font-heading mx-auto mt-4 max-w-[98%] text-[clamp(1.5rem,5vw,3rem)] leading-[1.1] text-primary sm:mt-6 sm:max-w-none sm:leading-tight">
            {fill(section.coupleLine)}
          </h3>
        )}
        {section.daughterLabel && (
          <p className="mt-2 text-xs tracking-[0.3em] text-secondary uppercase sm:mt-5">
            {fill(section.daughterLabel)}
          </p>
        )}
        {section.brideHostLine && (
          <p className="mx-auto mt-1 max-w-[94%] text-[clamp(0.88rem,3.1vw,1.35rem)] leading-[1.28] font-semibold text-ink sm:mt-2 sm:max-w-none sm:text-2xl sm:leading-normal">
            {fill(section.brideHostLine)}
          </p>
        )}
        {section.hashtag && (
          <p className="mt-3 font-heading text-sm leading-[1.3] tracking-widest text-secondary sm:mt-6 sm:text-lg sm:leading-normal">
            {fill(section.hashtag)}
          </p>
        )}
      </div>
    </section>
  );
}
