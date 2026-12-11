"use client";

import type { CoupleSectionConfig } from "@/types/wedding";
import { fill, getWedding, sectionStyle } from "@/lib/wedding-config";
import Reveal from "@/components/animations/RevealAnimation";
import Media from "@/components/common/Media";
import SectionHeading from "@/components/common/SectionHeading";
import DecorationLayer from "@/components/common/DecorationLayer";
import { useInvitation } from "@/components/common/InvitationContext";

export default function CoupleSection({ section }: { section: CoupleSectionConfig }) {
  const { locale } = useInvitation();
  const wedding = getWedding(locale);
  return (
    <section
      id={section.id}
      style={sectionStyle(section)}
      className={`section-divider-both invitation-section-spacing relative overflow-hidden bg-surface px-12 md:px-6 ${section.className ?? ""}`}
    >
      <DecorationLayer decorations={section.decorations} />
      <Reveal animation={section.animation}>
        <SectionHeading
          eyebrow={section.eyebrow}
          title={section.title}
          subtitle={section.subtitle}
          className="[&_h2]:text-[34px] [&_h2]:leading-[1.5] [&_p:last-child]:font-jost md:[&_h2]:text-4xl md:[&_h2]:leading-tight"
        />
        {section.hashtag && (
          <p className="gold-text mt-4 text-center text-lg tracking-widest">{fill(section.hashtag)}</p>
        )}
      </Reveal>

      <div className="relative z-10 mx-auto mt-16 grid max-w-4xl gap-[5.375rem] md:mt-14 md:grid-cols-2 md:gap-10">
        {section.people.map((p, i) => {
          const person = wedding.couple[p.ref];
          const parents = [
            person.father && `${locale === "hi" ? "श्री" : "Mr."} ${person.father}`,
            person.mother && `${locale === "hi" ? "श्रीमती" : "Mrs."} ${person.mother}`,
          ]
            .filter(Boolean)
            .join(locale === "hi" ? " एवं " : " & ");
          return (
            <article key={`${p.ref}-${i}`} className="text-center">
              <Reveal variant="mask" className="mx-auto w-full max-w-[18rem]">
                <div className="relative mx-auto aspect-square w-full max-w-[15rem]">
                  {section.photoFrame && (
                    <Media
                      src={section.photoFrame}
                      alt=""
                      sizes="(min-width: 768px) 240px, 70vw"
                      className="object-contain"
                    />
                  )}
                  <div className="absolute inset-[10%] overflow-hidden rounded-full bg-card">
                    <Media
                      src={person.image}
                      alt={person.imageAlt ?? person.name}
                      sizes="(min-width: 768px) 200px, 58vw"
                      className={`object-cover ${p.ref === "bride" ? "couple-photo--bride" : ""}`}
                    />
                  </div>
                </div>
              </Reveal>
              <Reveal animation="fadeUp" delay={0.15} className="mt-10 md:mt-6">
                {p.label && (
                  <p className="text-xs tracking-[0.35em] gold-ink uppercase">{p.label}</p>
                )}
                <h3 className="mt-3 text-[38px] leading-[1.4] text-primary md:mt-2 md:text-4xl md:leading-[1.1]">{person.name}</h3>
                {parents && (
                  <p className="mx-auto mt-3 max-w-xs text-sm leading-relaxed text-muted md:mt-2">
                    {p.relation ? `${p.relation} ` : ""}
                    {parents}
                  </p>
                )}
              </Reveal>
            </article>
          );
        })}
      </div>

      {section.connectorImage && (
        <div className="pointer-events-none absolute top-[54%] left-1/2 z-10 hidden h-12 w-12 -translate-x-1/2 -translate-y-1/2 md:block">
          <Media src={section.connectorImage} alt="" sizes="48px" className="object-contain" />
        </div>
      )}

      {section.quote && (
        <Reveal animation="fadeIn" className="mx-auto mt-24 max-w-xl text-center md:mt-16">
          <p className="font-script text-[28px] leading-[1.5] text-primary">
            “{fill(section.quote)}”
          </p>
        </Reveal>
      )}
    </section>
  );
}
