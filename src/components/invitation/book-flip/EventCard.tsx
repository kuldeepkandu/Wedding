"use client";

import { CalendarDays, MapPin, MoveLeft, MoveRight } from "lucide-react";
import { forwardRef, type CSSProperties } from "react";
import type { EventItem, EventLabels } from "@/types/wedding";
import { calendarUrl, formatDate, type Locale } from "@/lib/wedding-config";
import Media from "@/components/common/Media";
import Ornament from "@/components/common/Ornament";

type EventPageLayout = "photo" | "details";

interface Props {
  event: EventItem;
  index: number;
  total: number;
  labels: EventLabels;
  locale: Locale;
  texture?: string;
  layout: EventPageLayout;
  isLast: boolean;
}

function PageControls({ isLast, labels }: Pick<Props, "isLast" | "labels">) {
  return (
    <div className="event-book-page__controls">
      <button
        className="event-book-page__control event-book-page__control--quiet"
        type="button"
        data-book-nav="previous"
      >
        <MoveLeft aria-hidden="true" size={16} />
        <span>{labels.previous ?? "Previous"}</span>
      </button>
      <button
        className="event-book-page__control"
        type="button"
        data-book-nav="next"
      >
        <span>{isLast ? labels.end ?? "Finish invitation" : labels.next ?? "Next"}</span>
        <MoveRight aria-hidden="true" size={16} />
      </button>
    </div>
  );
}

function EventPhoto({
  event,
  index,
  total,
  labels,
  isLast,
}: Props) {
  return (
    <>
      <div className="event-book-page__eyebrow">
        <span>{labels.eventPrefix ?? "Event"} {String(index + 1).padStart(2, "0")}</span>
        <span>{String(total).padStart(2, "0")}</span>
      </div>
      <div className="event-book-page__photo">
        <Media
          src={event.image}
          alt={`${event.title} celebration`}
          width={1200}
          height={900}
          sizes="(max-width: 600px) 76vw, 34vw"
          className="absolute inset-0 h-full w-full object-cover"
        />
        {event.decorImage && (
          <Media
            src={event.decorImage}
            alt=""
            width={64}
            height={64}
            sizes="64px"
            className="event-book-page__photo-ornament object-contain"
          />
        )}
      </div>
      <h3 className="event-book-page__photo-title">{event.title}</h3>
      {event.description &&       <p className="event-book-page__caption">{event.description}</p>}
      <Ornament className="event-book-page__ornament" />
      <PageControls isLast={isLast} labels={labels} />
    </>
  );
}

function EventDetails({
  event,
  labels,
  locale,
  isLast,
}: Props) {
  return (
    <>
      <div className="event-book-page__detail-head">
        <p className="event-book-page__eyebrow">{labels.eventPrefix ?? "Event"}</p>
        <h3 className="event-book-page__title">{event.title}</h3>
        <p className="event-book-page__date">{formatDate(event.date, locale)}</p>
        <Ornament className="event-book-page__ornament" />
      </div>
      <dl className="event-book-page__facts">
        {event.time && (
          <div>
            <dt>{labels.when ?? "When"}</dt>
            <dd>{event.time}</dd>
          </div>
        )}
        {event.venue && (
          <div>
            <dt>{labels.where ?? "Where"}</dt>
            <dd>{event.venue}</dd>
          </div>
        )}
        {event.dressCode && (
          <div>
            <dt>{labels.dressCode ?? "Dress code"}</dt>
            <dd>{event.dressCode}</dd>
          </div>
        )}
      </dl>
      {event.notes && (
        <p className="event-book-page__note">
          <span>{labels.notes ?? "Note"}:</span> {event.notes}
        </p>
      )}
      <div className="event-book-page__actions">
        {event.mapUrl && (
          <a href={event.mapUrl} target="_blank" rel="noreferrer">
            <MapPin aria-hidden="true" size={15} />
            <span>{labels.directions ?? "Directions"}</span>
          </a>
        )}
        <a href={calendarUrl(event, locale)} target="_blank" rel="noreferrer">
          <CalendarDays aria-hidden="true" size={15} />
          <span>{labels.calendar ?? "Add to calendar"}</span>
        </a>
      </div>
      {event.description && <p className="event-book-page__description">{event.description}</p>}
      <PageControls isLast={isLast} labels={labels} />
    </>
  );
}

const EventCard = forwardRef<HTMLDivElement, Props>(function EventCard(props, ref) {
  const { event, index, layout, texture } = props;
  const { locale } = props;
  const pageStyle: CSSProperties = texture
    ? { "--event-book-texture": `url("${texture}")` } as CSSProperties
    : {};

  return (
    <div
      ref={ref}
      className={`event-book-page event-book-page--${layout}`}
      data-book-page
      data-density="soft"
      aria-label={`${event.title} ${layout === "photo" ? (locale === "hi" ? "चित्र" : "photograph") : (locale === "hi" ? "विवरण" : "details")}`}
    >
      <div className="event-book-page__paper" style={pageStyle}>
        {layout === "photo" ? <EventPhoto {...props} /> : <EventDetails {...props} />}
        <span className="event-book-page__number" aria-hidden="true">
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>
    </div>
  );
});

export default EventCard;
