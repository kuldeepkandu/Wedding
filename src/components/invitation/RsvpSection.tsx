"use client";

import { Heart } from "lucide-react";
import type { RsvpSection as RsvpConfig } from "@/types/wedding";
import { fill, getWedding, sectionStyle } from "@/lib/wedding-config";
import Reveal from "@/components/animations/RevealAnimation";
import SectionHeading from "@/components/common/SectionHeading";
import DecorationLayer from "@/components/common/DecorationLayer";
import Media from "@/components/common/Media";
import { useInvitation } from "@/components/common/InvitationContext";

export default function RsvpSection({ section }: { section: RsvpConfig }) {
  const { locale } = useInvitation();
  const wedding = getWedding(locale);
  return (
    <section
      id={section.id}
      style={sectionStyle(section)}
      className={`section-divider-both invitation-section-spacing paper relative overflow-hidden px-6 ${section.className ?? ""}`}
    >
      <DecorationLayer decorations={section.decorations} />
      <Reveal animation={section.animation}>
        <Heart className="mx-auto mb-4 text-[#f3d889]" size={26} fill="currentColor" aria-hidden="true" />
      </Reveal>
      {section.footerNote && (
        <p className="mb-6 text-center text-sm text-white/90 italic">{fill(section.footerNote)}</p>
      )}
      <Reveal animation={section.animation}>
        <SectionHeading
          eyebrow={section.eyebrow}
          title={section.title}
          subtitle={section.description}
          className="[&_h2]:text-white [&_p]:text-white/80"
        />
      </Reveal>

      <div className="relative mx-auto mt-10 w-full max-w-4xl overflow-hidden rounded-[2rem] border-4 border-white/80 shadow-2xl">
        {section.sceneImage && (
          <Media
            src={section.sceneImage}
            alt=""
            sizes="(min-width: 896px) 896px, 100vw"
            className="object-cover"
          />
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-black/10 via-transparent to-black/35" />
        <Reveal animation="fadeUp" delay={0.1} className="relative z-10 m-3 sm:m-6">
          <div className="rounded-[1.75rem] border border-secondary/30 bg-surface/95 p-4 shadow-2xl backdrop-blur-sm sm:p-6">
            {section.mapEmbedUrl && (
              <div className="relative h-64 overflow-hidden rounded-xl border border-secondary/30 sm:h-80 lg:h-[22rem]">
                <iframe
                  title={`Map to ${wedding.wedding.venue}`}
                  src={section.mapEmbedUrl}
                  loading="lazy"
                  allowFullScreen
                  referrerPolicy="no-referrer-when-downgrade"
                  className="absolute inset-0 h-full w-full border-0"
                />
              </div>
            )}
            <div className="flex flex-col items-start gap-4 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs tracking-[0.25em] text-muted uppercase">{locale === "hi" ? "विवाह स्थल" : "Wedding Venue"}</p>
                <p className="mt-1 text-lg text-primary">{wedding.wedding.venue}</p>
              </div>
              {wedding.wedding.mapUrl && (
                <a
                  href={wedding.wedding.mapUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full border border-secondary/60 px-4 py-2 text-xs tracking-wider text-primary uppercase transition hover:bg-primary hover:text-white"
                >
                  {locale === "hi" ? "रास्ता देखें" : "Get Directions"}
                </a>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
