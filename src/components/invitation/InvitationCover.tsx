"use client";

"use client";

import { useEffect, useRef } from "react";
import type { CoverSection, Person } from "@/types/wedding";
import { fill, getWedding } from "@/lib/wedding-config";
import { gsap, motionAllowed, registerGsap } from "@/lib/animations";
import Media from "@/components/common/Media";
import { useInvitation } from "@/components/common/InvitationContext";

function parentNames(person: Person, locale: "en" | "hi"): string {
  if (locale === "hi") {
    return [person.father && `श्री ${person.father}`, person.mother && `श्रीमती ${person.mother}`]
      .filter(Boolean)
      .join(" एवं ");
  }
  return [
    person.father && `Mr. ${person.father}`,
    person.mother && `Mrs. ${person.mother}`,
  ]
    .filter((name): name is string => Boolean(name))
    .join(" & ");
}

export default function InvitationCover({ section }: { section: CoverSection }) {
  const shell = useRef<HTMLDivElement>(null);
  const { locale } = useInvitation();
  const wedding = getWedding(locale);
  const groomParents = parentNames(wedding.couple.groom, locale);
  const brideParents = parentNames(wedding.couple.bride, locale);

  useEffect(() => {
    const element = shell.current;
    if (!element || !motionAllowed()) return;

    registerGsap();
    let observer: IntersectionObserver | undefined;
    const context = gsap.context(() => {
      gsap.set(element, {
          clipPath: "inset(0 0 100% 0)",
          scaleY: 0.98,
          transformOrigin: "top center",
      });
      observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry?.isIntersecting) return;
          observer?.disconnect();
          gsap.to(element, {
            clipPath: "inset(0 0 0% 0)",
            scaleY: 1,
            duration: 1.35,
            ease: "power3.out",
            clearProps: "clipPath,scale,transformOrigin",
          });
        },
        { threshold: 0.1 },
      );
      observer.observe(element.parentElement ?? element);
    }, element);

    return () => {
      observer?.disconnect();
      context.revert();
    };
  }, []);

  return (
    <section
      id={section.id}
      aria-label={fill(section.title)}
      className={`section-divider-both invitation-scroll-section ${section.className ?? ""}`}
    >
      <span className="invitation-scroll-backdrop" aria-hidden="true" />
      <div ref={shell} className="invitation-scroll-shell">
        <Media
          src={section.poster ?? "/images/reference/Scroll-Frame.webp"}
          alt=""
          priority
          sizes="(max-width: 768px) 92vw, 700px"
          className="invitation-scroll-frame"
        />
        <div className="invitation-scroll-content">
          <span className="invitation-scroll-emblem">
            <Media
              src={section.emblem ?? "/images/reference/Ganesha-Emblem.png"}
              alt=""
              priority
              sizes="120px"
              className="object-contain"
            />
          </span>
          <span className="invitation-scroll-shloka" lang="hi">
            <span>वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ,</span>
            <span>निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा ॥</span>
          </span>
          {groomParents && (
            <span className="invitation-scroll-parents">{groomParents}</span>
          )}
          <span className="invitation-scroll-request">
            {locale === "hi"
              ? "अपने प्रिय पुत्र के शुभ विवाह समारोह में आपकी गरिमामयी उपस्थिति के लिए सादर आमंत्रित करते हैं"
              : "Cordially request the honor of your presence at the wedding celebration of our beloved son"}
          </span>
          <span className="invitation-scroll-couple">
            <span className="invitation-scroll-name">{wedding.couple.groom.name}</span>
            <span className="invitation-scroll-and">{locale === "hi" ? "एवं" : "and"}</span>
            <span className="invitation-scroll-name">{wedding.couple.bride.name}</span>
          </span>
          <span className="invitation-scroll-relation">{locale === "hi" ? "सुपुत्री" : "Daughter of"}</span>
          {brideParents && (
            <span className="invitation-scroll-parents">{brideParents}</span>
          )}
          {wedding.wedding.hashtag && (
            <span className="invitation-scroll-hashtag">{fill("{wedding.hashtag}", undefined, locale)}</span>
          )}
        </div>
      </div>
    </section>
  );
}
