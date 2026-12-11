"use client";

import type { FooterSectionConfig } from "@/types/wedding";
import { fill, formatDate, getWedding, sectionStyle } from "@/lib/wedding-config";
import Reveal from "@/components/animations/RevealAnimation";
import Media from "@/components/common/Media";
import Ornament from "@/components/common/Ornament";
import DecorationLayer from "@/components/common/DecorationLayer";
import { useInvitation } from "@/components/common/InvitationContext";

export default function FooterSection({ section }: { section: FooterSectionConfig }) {
  const { locale } = useInvitation();
  const wedding = getWedding(locale);
  return (
    <footer
      id={section.id}
      style={sectionStyle(section)}
      className={`section-divider-both invitation-section-spacing relative isolate min-h-[100svh] overflow-hidden px-6 text-center text-primary ${section.className ?? ""}`}
    >
      <DecorationLayer decorations={section.decorations} />
      {section.patternImage && (
        <div
          aria-hidden="true"
          className="footer-floral-pattern pointer-events-none absolute inset-0 z-0"
          style={{ backgroundImage: `url("${section.patternImage}")` }}
        />
      )}
      <Reveal
        animation={section.animation}
        stagger={0.14}
        className="footer-section-content relative z-10 mx-auto flex w-full max-w-2xl flex-col items-center justify-between"
      >
        {section.quote && (
          <p data-reveal-item className="font-script mx-auto max-w-3xl text-[clamp(2rem,4.5vw,3.5rem)] leading-[1.25] gold-ink">
            “{fill(section.quote)}”
          </p>
        )}
        {section.sealImage && (
          <div data-reveal-item className="relative mx-auto mt-10 h-32 w-32 sm:mt-12 sm:h-36 sm:w-36">
            <Media src={section.sealImage} alt="" sizes="144px" className="object-contain" />
            {section.monogram && (
              <span className="absolute inset-0 flex items-center justify-center pt-1 font-heading text-2xl text-white sm:text-3xl">
                {fill(section.monogram)}
              </span>
            )}
          </div>
        )}
        {section.monogram && (
          !section.sealImage && (
            <p data-reveal-item className="gold-text font-script mt-8 text-6xl sm:text-7xl">
              {fill(section.monogram)}
            </p>
          )
        )}
        {section.names && (
          <p data-reveal-item className="mt-6 font-heading text-2xl text-primary sm:mt-8 sm:text-3xl">
            {fill(section.names)}
          </p>
        )}
        <div data-reveal-item className="mt-5">
          <Ornament glyph={section.ornament} />
        </div>
        {section.thanks && (
          <p data-reveal-item className="mt-5 font-heading text-lg text-primary sm:text-2xl">
            {fill(section.thanks)}
          </p>
        )}
        {section.showDate !== false && (
          <p data-reveal-item className="mt-6 text-sm text-primary">
            {formatDate(wedding.wedding.date, locale)}
          </p>
        )}
        {section.showVenue !== false && (
          <p data-reveal-item className="mt-1 text-sm text-primary/80">
            {wedding.wedding.venue}
          </p>
        )}
        {section.credit?.show && section.credit.text && (
          <p data-reveal-item className="mt-8 text-xs text-primary/65">
            {section.credit.url ? (
              <a href={section.credit.url} target="_blank" rel="noopener noreferrer" className="underline">
                {section.credit.text}
              </a>
            ) : (
              section.credit.text
            )}
          </p>
        )}
      </Reveal>
    </footer>
  );
}
