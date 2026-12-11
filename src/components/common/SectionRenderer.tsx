"use client";

import type { ComponentType } from "react";
import type { CoverSection, SectionConfig, SectionType } from "@/types/wedding";
import { getSections, getWedding } from "@/lib/wedding-config";
import InvitationCover from "@/components/invitation/InvitationCover";
import InvitationOpening from "@/components/invitation/InvitationOpening";
import HeroSection from "@/components/invitation/HeroSection";
import BlessingSection from "@/components/invitation/BlessingSection";
import CoupleSection from "@/components/invitation/CoupleSection";
import SaveTheDate from "@/components/invitation/SaveTheDate";
import GallerySection from "@/components/invitation/GallerySection";
import WeddingEvents from "@/components/invitation/book-flip";
import RsvpSection from "@/components/invitation/RsvpSection";
import FooterSection from "@/components/invitation/FooterSection";
import DecorationLayer from "@/components/common/DecorationLayer";
import { useInvitation } from "@/components/common/InvitationContext";

/** Typed registry: every section type maps to the component that renders it. */
type Registry = {
  [K in SectionType]: ComponentType<{ section: Extract<SectionConfig, { type: K }> }>;
};

const registry: Registry = {
  invitationCover: InvitationCover,
  hero: HeroSection,
  blessing: BlessingSection,
  couple: CoupleSection,
  saveTheDate: SaveTheDate,
  gallery: GallerySection,
  weddingEvents: WeddingEvents,
  rsvp: RsvpSection,
  footer: FooterSection,
};

/** Renders sections in the order they appear in wedding.json, skipping disabled ones. */
export default function SectionRenderer() {
  const { locale } = useInvitation();
  const wedding = getWedding(locale);
  const sections = getSections(locale);
  const opening = sections.find(
    (section): section is CoverSection =>
      section.id === "opening" && section.type === "invitationCover",
  );

  return (
    <>
      {opening && <InvitationOpening section={opening} />}
      {sections.map((section) => {
        const Component = registry[section.type] as
          | ComponentType<{ section: SectionConfig }>
          | undefined;
        // Unknown types are ignored instead of crashing the page.
        if (!Component) return null;
        return <Component key={section.id} section={section} />;
      })}
      <DecorationLayer decorations={wedding.decorations} global />
    </>
  );
}
