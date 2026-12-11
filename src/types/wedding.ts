export type AnimationName =
  | "none"
  | "fadeUp"
  | "fadeIn"
  | "scaleIn"
  | "reveal"
  | "cinematicReveal"
  | "parallaxReveal";

export interface SiteConfig {
  title: string;
  description: string;
  lang?: string;
  favicon?: string;
  url?: string;
  locale?: string;
  ogImage?: string;
  themeColor?: string;
  keywords?: string[];
  share?: {
    title?: string;
    description?: string;
    image?: string;
    twitterHandle?: string;
  };
}

export interface ThemeConfig {
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  textColor: string;
  surfaceColor?: string;
  mutedTextColor?: string;
  /** Must be one of the fonts registered in src/lib/fonts.ts */
  headingFont: string;
  bodyFont: string;
  scriptFont?: string;
  devanagariFont?: string;
}

export interface AnimationsConfig {
  enabled?: boolean;
  smoothScroll?: boolean;
  scrollDuration?: number;
  revealDuration?: number;
  parallaxEnabled?: boolean;
  mobileParallaxFactor?: number;
  petalCount?: number;
  mobilePetalCount?: number;
  reducedMotionSupport?: boolean;
}

export interface DecorationPosition {
  top?: string;
  right?: string;
  bottom?: string;
  left?: string;
  width?: string;
  height?: string;
}

export interface DecorationConfig {
  id: string;
  src?: string;
  alt?: string;
  fit?: "cover" | "contain" | "fill";
  position?: {
    desktop?: DecorationPosition;
    mobile?: DecorationPosition;
  };
  positionMode?: "absolute" | "fixed";
  zIndex?: number;
  opacity?: number;
  flipX?: boolean;
  flipY?: boolean;
  count?: number;
  mobileCount?: number;
  spriteFrames?: number;
  animation?: {
    type: "fall" | "float" | "sway" | "bob" | "fly" | "rise" | "sprite";
    duration?: number;
    delay?: number;
    stagger?: number;
    repeat?: number;
    ease?: string;
    amplitude?: number;
    drift?: number;
    rotation?: number;
  };
}

export interface MusicConfig {
  enabled?: boolean;
  /** Start after the first user interaction (the cover tap, or first touch/click). */
  autoplay?: boolean;
  startOnOpen?: boolean;
  src: string;
  startAtSeconds?: number;
  loop?: boolean;
  volume?: number;
  showVolume?: boolean;
  labels?: { play?: string; pause?: string; volume?: string };
}

export interface Person {
  name: string;
  father?: string;
  mother?: string;
  image?: string;
  imageAlt?: string;
}

export interface WeddingMeta {
  /** ISO date YYYY-MM-DD */
  date: string;
  /** Display time */
  time: string;
  /** 24h HH:MM used for the countdown */
  startTime: string;
  timezone: string;
  /** e.g. +05:30 */
  utcOffset: string;
  venue: string;
  mapUrl?: string;
  hashtag?: string;
}

export interface EventItem {
  id: string;
  title: string;
  /** ISO date YYYY-MM-DD */
  date: string;
  /** Display time, e.g. "6:00 PM onwards" */
  time?: string;
  /** 24h HH:MM, used for Add to Calendar */
  startTime?: string;
  durationHours?: number;
  description?: string;
  venue?: string;
  image?: string;
  decorImage?: string;
  mapUrl?: string;
  dressCode?: string;
  notes?: string;
  animation?: AnimationName;
}

interface BaseSection {
  id: string;
  enabled?: boolean;
  animation?: AnimationName;
  className?: string;
  backgroundImage?: string;
  backgroundSize?: string;
  backgroundPosition?: string;
  backgroundRepeat?: string;
  decorations?: DecorationConfig[];
}

export interface CoverSection extends BaseSection {
  type: "invitationCover";
  eyebrow?: string;
  title: string;
  tapLabel?: string;
  scrollLabel?: string;
  poster?: string;
  openingPoster?: string;
  emblem?: string;
  video?: string;
  petalImage?: string;
}

export interface HeroSection extends BaseSection {
  type: "hero";
  eyebrow?: string;
  title: string;
  subtitle?: string;
  backgroundImage?: string;
  mobileBackgroundImage?: string;
  emblem?: string;
  scrollLabel?: string;
}

export interface BlessingSection extends BaseSection {
  type: "blessing";
  emblem?: string;
  emblemAlt?: string;
  title?: string;
  shloka?: string[];
  hostLine?: string;
  invitationText?: string;
  coupleLine?: string;
  daughterLabel?: string;
  brideHostLine?: string;
  hashtag?: string;
}

export interface CouplePersonRef {
  ref: "groom" | "bride";
  label?: string;
  relation?: string;
}

export interface CoupleSectionConfig extends BaseSection {
  type: "couple";
  eyebrow?: string;
  title: string;
  subtitle?: string;
  hashtag?: string;
  people: CouplePersonRef[];
  quote?: string;
  photoFrame?: string;
  connectorImage?: string;
}

export interface SaveTheDateSection extends BaseSection {
  type: "saveTheDate";
  eyebrow?: string;
  title: string;
  description?: string;
  sealLabel?: string;
  revealedLabel?: string;
  pullLabel?: string;
  celebrationPetalImage?: string;
  celebrationPetalCount?: number;
  unitLabels?: [string, string, string, string];
  doorImage?: string;
  pullImage?: string;
}

export interface GalleryImage {
  src: string;
  alt?: string;
  caption?: string;
}

export interface GallerySection extends BaseSection {
  type: "gallery";
  eyebrow?: string;
  title: string;
  subtitle?: string;
  scrollLabel?: string;
  images: GalleryImage[];
}

export interface EventLabels {
  close?: string;
  next?: string;
  previous?: string;
  end?: string;
  directions?: string;
  calendar?: string;
  eventPrefix?: string;
  dressCode?: string;
  notes?: string;
  open?: string;
  when?: string;
  where?: string;
  backCover?: string;
  bookRegion?: string;
  previousPage?: string;
  nextPage?: string;
  openBook?: string;
}

export interface EventBookConfig {
  pageWidth?: number;
  pageHeight?: number;
  portraitPageWidth?: number;
  portraitPageHeight?: number;
  mobilePageWidth?: number;
  mobilePageHeight?: number;
  flippingTime?: number;
  maxShadowOpacity?: number;
}

export interface EventsSection extends BaseSection {
  type: "weddingEvents";
  title: string;
  coverEmblem?: string;
  coverImage?: string;
  bookTexture?: string;
  book?: EventBookConfig;
  tapLabel?: string;
  ornament?: string;
  subtitle?: string;
  labels?: EventLabels;
  events: EventItem[];
}

export interface RsvpSection extends BaseSection {
  type: "rsvp";
  eyebrow?: string;
  title: string;
  description?: string;
  footerNote?: string;
  sceneImage?: string;
  mapEmbedUrl?: string;
}

export interface FooterSectionConfig extends BaseSection {
  type: "footer";
  quote?: string;
  patternImage?: string;
  sealImage?: string;
  monogram?: string;
  names?: string;
  ornament?: string;
  thanks?: string;
  showDate?: boolean;
  showVenue?: boolean;
  credit?: { show?: boolean; text?: string; url?: string };
}

export type SectionConfig =
  | CoverSection
  | HeroSection
  | BlessingSection
  | CoupleSectionConfig
  | SaveTheDateSection
  | GallerySection
  | EventsSection
  | RsvpSection
  | FooterSectionConfig;

export type SectionType = SectionConfig["type"];

export interface WeddingConfig {
  site: SiteConfig;
  theme: ThemeConfig;
  animations: AnimationsConfig;
  music: MusicConfig;
  decorations?: DecorationConfig[];
  couple: { groom: Person; bride: Person };
  wedding: WeddingMeta;
  sections: SectionConfig[];
}
