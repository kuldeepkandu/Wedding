import raw from "@/data/wedding.json";
import type { CSSProperties } from "react";
import type {
  EventItem,
  EventsSection,
  Person,
  SectionConfig,
  WeddingConfig,
} from "@/types/wedding";
import hindiOverrides from "@/data/wedding-hi";

/** The single source of truth. JSON literal types are widened, so cast once here. */
export const wedding = raw as unknown as WeddingConfig;

export type Locale = "en" | "hi";

export function getWedding(locale: Locale = "en"): WeddingConfig {
  if (locale === "en") return wedding;

  const {
    site,
    couple,
    wedding: weddingOverrides,
    musicLabels,
    sections: translations,
  } = hindiOverrides;
  const localizedSections = wedding.sections.map((section) => {
    switch (section.id) {
      case "opening":
        return { ...section, ...translations.opening };
      case "hero":
        return { ...section, ...translations.hero };
      case "couple":
        return { ...section, ...translations.couple };
      case "save-the-date":
        return { ...section, ...translations.saveTheDate };
      case "events":
        return {
          ...section,
          ...translations.events,
          events: section.type === "weddingEvents"
            ? section.events.map((event) => ({
                ...event,
                ...translations.events.events[event.id],
              }))
            : [],
        };
      case "rsvp":
        return { ...section, ...translations.rsvp };
      case "footer":
        return { ...section, ...translations.footer };
      default:
        return section;
    }
  }) as SectionConfig[];

  return {
    ...wedding,
    site: { ...wedding.site, ...site },
    couple: {
      groom: { ...wedding.couple.groom, ...couple.groom },
      bride: { ...wedding.couple.bride, ...couple.bride },
    },
    wedding: { ...wedding.wedding, ...weddingOverrides },
    music: {
      ...wedding.music,
      labels: { ...wedding.music.labels, ...musicLabels },
    },
    sections: localizedSections,
  };
}

/** "2027-03-01" -> "Mon, 1 Mar 2027" (timezone-safe, hydration-safe) */
export function formatDate(iso: string, locale: Locale = "en"): string {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  if (locale === "hi") {
    return d.toLocaleDateString("hi-IN", {
      timeZone: "UTC",
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  }
  const o = { timeZone: "UTC" } as const;
  const wd = d.toLocaleDateString("en-GB", { ...o, weekday: "short" });
  const day = d.toLocaleDateString("en-GB", { ...o, day: "numeric" });
  const mon = d.toLocaleDateString("en-GB", { ...o, month: "short" });
  return `${wd}, ${day} ${mon} ${d.getUTCFullYear()}`;
}

type TemplateContext = Record<string, Record<string, string>>;

function person(p: Person): Record<string, string> {
  const name = p.name.trim();
  return {
    name,
    father: p.father ?? "",
    mother: p.mother ?? "",
    firstName: name.split(/\s+/)[0] ?? "",
    initial: name.charAt(0),
  };
}

function buildContext(config: WeddingConfig): TemplateContext {
  const w = config.wedding;
  return {
    groom: person(config.couple.groom),
    bride: person(config.couple.bride),
    wedding: {
      date: w.date,
      dateLabel: formatDate(w.date, config.site.lang === "hi" ? "hi" : "en"),
      time: w.time,
      venue: w.venue,
      hashtag: w.hashtag ?? "",
    },
  };
}

/**
 * Resolves {groom.name}, {bride.firstName}, {wedding.dateLabel}, ... in any JSON string,
 * so names/dates are written once and referenced everywhere.
 */
export function fill(text?: string, extra?: TemplateContext, locale: Locale = "en"): string {
  if (!text) return "";
  const context = buildContext(getWedding(locale));
  return text.replace(/\{(\w+)\.(\w+)\}/g, (match, a: string, b: string) => {
    return extra?.[a]?.[b] ?? context[a]?.[b] ?? match;
  });
}

/** Sections in JSON order, with disabled ones removed. */
export function getSections(locale: Locale = "en"): SectionConfig[] {
  return getWedding(locale).sections.filter((s) => s.enabled !== false);
}

export function hasCover(locale: Locale = "en"): boolean {
  return getSections(locale).some((s) => s.type === "invitationCover");
}

export function getEvents(locale: Locale = "en"): EventItem[] {
  const sec = getSections(locale).find(
    (s): s is EventsSection => s.type === "weddingEvents",
  );
  return sec?.events ?? [];
}

export function sectionStyle(section: Pick<SectionConfig, "backgroundImage" | "backgroundSize" | "backgroundPosition" | "backgroundRepeat">): CSSProperties {
  if (!section.backgroundImage) return {};
  return {
    backgroundImage: `url("${section.backgroundImage}")`,
    backgroundSize: section.backgroundSize ?? "cover",
    backgroundPosition: section.backgroundPosition ?? "center",
    backgroundRepeat: section.backgroundRepeat ?? "no-repeat",
  };
}

/** ISO timestamp with offset used by the Save The Date countdown. */
export function countdownTarget(locale: Locale = "en"): string {
  const w = getWedding(locale).wedding;
  return `${w.date}T${w.startTime}:00${w.utcOffset}`;
}

export function calendarUrl(ev: EventItem, locale: Locale = "en"): string {
  const [h = 18, m = 0] = (ev.startTime ?? "18:00").split(":").map(Number);
  const [y, mo, d] = ev.date.split("-").map(Number);
  const start = new Date(Date.UTC(y, mo - 1, d, h, m));
  const end = new Date(start.getTime() + (ev.durationHours ?? 3) * 3_600_000);
  const fmt = (dt: Date) => dt.toISOString().replace(/[-:]/g, "").slice(0, 15);
  const enc = encodeURIComponent;
  return (
    "https://calendar.google.com/calendar/render?action=TEMPLATE" +
    `&text=${enc(ev.title)}` +
    `&details=${enc(ev.description ?? "")}` +
    `&location=${enc(ev.venue ?? getWedding(locale).wedding.venue)}` +
    `&ctz=${enc(getWedding(locale).wedding.timezone)}` +
    `&dates=${fmt(start)}/${fmt(end)}`
  );
}
