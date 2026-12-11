"use client";

/*
  Isolated "Wedding Functions" book-flip component.

  This folder is the single home for the book-flip feature:
    - BookFlip.tsx   — this file: react-pageflip shell, lifecycle, and navigation
    - EventCard.tsx  — individual page content (photo + details layouts)
    - book-flip.css  — every book-flip related style (imported once via src/app/globals.css)

  Nothing outside this folder should reference .wedding-book-*, .wedding-flipbook-*,
  .event-book-page*, or .stf__* class names — those belong exclusively to this component.
*/

import {
  forwardRef,
  memo,
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type RefObject,
} from "react";
import { MoveLeft, MoveRight } from "lucide-react";
import HTMLFlipBook from "react-pageflip";
import type { EventItem, EventsSection } from "@/types/wedding";
import { fill, formatDate, sectionStyle, type Locale } from "@/lib/wedding-config";
import { motionAllowed } from "@/lib/animations";
import Media from "@/components/common/Media";
import Ornament from "@/components/common/Ornament";
import DecorationLayer from "@/components/common/DecorationLayer";
import { useInvitation } from "@/components/common/InvitationContext";
import EventCard from "./EventCard";

type BookLayout = "landscape" | "portrait-small" | "portrait-large";

interface PageFlipApi {
  flipNext(corner?: "top" | "bottom"): void;
  getCurrentPageIndex(): number;
  getBoundsRect(): { left: number; top: number };
  getFlipController(): {
    flip(position: { x: number; y: number }): void;
  };
}

interface FlipBookHandle {
  pageFlip(): PageFlipApi;
}

interface FlipEvent {
  data: unknown;
}

function getLayout(): BookLayout {
  if (window.innerWidth < 768) return "portrait-small";
  if (window.innerHeight > window.innerWidth) return "portrait-large";
  return "landscape";
}

function displayEvent(event: EventItem, locale: Locale): EventItem {
  return {
    ...event,
    title: fill(event.title, undefined, locale),
    description: fill(event.description, undefined, locale),
    venue: fill(event.venue, undefined, locale),
    dressCode: fill(event.dressCode, undefined, locale),
    notes: fill(event.notes, undefined, locale),
  };
}

function flipBackward(pageFlip: PageFlipApi): void {
  const bounds = pageFlip.getBoundsRect();
  // PageFlip.flipPrev() assumes the book begins at the viewport origin.
  pageFlip.getFlipController().flip({
    x: bounds.left + 10,
    y: bounds.top + 1,
  });
}

const BookCover = forwardRef<HTMLButtonElement, { section: EventsSection; locale: Locale }>(function BookCover({
  section,
  locale,
}, ref) {
  const coverStyle = section.coverImage
    ? { backgroundImage: `linear-gradient(180deg, rgb(55 5 19 / 20%), rgb(55 5 19 / 48%)), url("${section.coverImage}")` }
    : undefined;

  return (
    <button
      className="wedding-book-cover"
      type="button"
      ref={ref}
      data-book-page
      data-density="hard"
      data-book-nav="next"
      aria-label={fill(section.tapLabel, undefined, locale) || (locale === "hi" ? "विवाह आयोजनों की पुस्तिका खोलें" : "Open the wedding functions book")}
    >
      <span className="wedding-book-cover__face wedding-book-cover__face--front">
        <span className="wedding-book-cover__art" aria-hidden="true" style={coverStyle} />
        <span className="wedding-book-cover__inner">
          <span className="wedding-book-cover__content">
            {section.coverEmblem && (
              <span className="wedding-book-cover__emblem">
                <Media src={section.coverEmblem} alt="" sizes="56px" className="object-contain" />
              </span>
            )}
            <span className="wedding-book-cover__couple">
              {fill(locale === "hi" ? "{groom.name} एवं {bride.name}" : "{groom.name} & {bride.name}", undefined, locale)}
            </span>
            <span className="wedding-book-cover__title">{fill(section.title, undefined, locale)}</span>
            <Ornament glyph={section.ornament} className="wedding-book-cover__ornament" />
          </span>
          <span className="wedding-book-cover__tap">
            <span>{fill(section.tapLabel, undefined, locale) || "tab the cover to open"}</span>
            <MoveRight aria-hidden="true" size={15} />
          </span>
        </span>
      </span>
      <span className="wedding-book-cover__face wedding-book-cover__face--back" aria-hidden="true">
        <span className="wedding-book-cover__art" style={coverStyle} />
      </span>
    </button>
  );
});

function BookPageControls({
  labels,
  showClose = false,
  isLast = false,
}: {
  labels: NonNullable<EventsSection["labels"]>;
  showClose?: boolean;
  isLast?: boolean;
}) {
  return (
    <div className="wedding-book-content-page__controls">
      <button type="button" data-book-nav={showClose ? "close" : "previous"}>
        {showClose ? labels.close ?? "Close" : labels.previous ?? "Previous"}
      </button>
      <button type="button" data-book-nav="next">
        {isLast ? labels.end ?? "End" : labels.next ?? "Next"}
      </button>
    </div>
  );
}

const BookIntroPage = forwardRef<HTMLDivElement, { section: EventsSection }>(
  function BookIntroPage({ section }, ref) {
    const labels = section.labels ?? {};
    return (
      <div ref={ref} className="wedding-book-content-page" data-book-page data-density="soft">
        <div
          className="wedding-book-content-page__paper wedding-book-content-page__paper--intro"
          style={
            section.bookTexture
              ? ({ "--event-book-texture": `url("${section.bookTexture}")` } as CSSProperties)
              : undefined
          }
        >
          {section.coverEmblem && (
            <Media
              src={section.coverEmblem}
              alt=""
              width={96}
              height={96}
              className="wedding-book-content-page__emblem object-contain"
            />
          )}
          <h2>{fill(section.title)}</h2>
          <Ornament glyph={section.ornament} />
          <p>{fill(section.subtitle)}</p>
          <BookPageControls labels={labels} showClose />
        </div>
      </div>
    );
  },
);

const BookIndexPage = forwardRef<HTMLDivElement, { section: EventsSection; locale: Locale }>(
  function BookIndexPage({ section, locale }, ref) {
    const labels = section.labels ?? {};
    return (
      <div ref={ref} className="wedding-book-content-page" data-book-page data-density="soft">
        <div
          className="wedding-book-content-page__paper"
          style={
            section.bookTexture
              ? ({ "--event-book-texture": `url("${section.bookTexture}")` } as CSSProperties)
              : undefined
          }
        >
          <p className="wedding-book-content-page__eyebrow">{fill(section.title)}</p>
          <Ornament glyph={section.ornament} />
          <ol className="wedding-book-content-page__event-list">
            {section.events.map((event, index) => (
              <li key={event.id}>
                <span>{String(index + 1).padStart(2, "0")} · {fill(event.title)}</span>
                <span>{formatDate(event.date, locale)}</span>
              </li>
            ))}
          </ol>
          <BookPageControls labels={labels} showClose />
        </div>
      </div>
    );
  },
);

const BookBackCover = forwardRef<HTMLDivElement, { section: EventsSection; locale: Locale }>(
  function BookBackCover({ section, locale }, ref) {
    const coverStyle = section.coverImage
      ? { backgroundImage: `url("${section.coverImage}")` }
      : undefined;

    return (
      <div
        ref={ref}
        className="wedding-book-back-cover"
        data-book-page
        data-density="hard"
        data-book-nav="close"
        role="button"
        tabIndex={0}
        aria-label={section.labels?.backCover ?? "Back cover. Close the wedding functions book"}
      >
        <div className="wedding-book-back-cover__face wedding-book-back-cover__face--front">
          {section.coverImage && (
            <span className="wedding-book-back-cover__art" aria-hidden="true" style={coverStyle} />
          )}
          <div className="wedding-book-back-cover__inner">
            <Ornament glyph={section.ornament} />
            <p>{fill(locale === "hi" ? "{groom.name} एवं {bride.name}" : "{groom.name} & {bride.name}", undefined, locale)}</p>
            <span>{fill(section.subtitle)}</span>
          </div>
        </div>
        <div
          className="wedding-book-back-cover__face wedding-book-back-cover__face--back"
          aria-hidden="true"
        >
          {section.coverImage && <span className="wedding-book-back-cover__art" style={coverStyle} />}
          <div className="wedding-book-back-cover__inner">
            <Ornament glyph={section.ornament} />
            <p>{fill(locale === "hi" ? "{groom.name} एवं {bride.name}" : "{groom.name} & {bride.name}", undefined, locale)}</p>
            <span>{fill(section.subtitle)}</span>
          </div>
        </div>
      </div>
    );
  },
);

interface FlipbookCanvasProps {
  section: EventsSection;
  locale: Locale;
  layout: BookLayout;
  pageFlipRef: RefObject<FlipBookHandle | null>;
  onPageChange: (page: number) => void;
  onReady: () => void;
  onFlipStateChange: (flipping: boolean) => void;
}

const FlipbookCanvas = memo(function FlipbookCanvas({
  section,
  locale,
  layout,
  pageFlipRef,
  onPageChange,
  onReady,
  onFlipStateChange,
}: FlipbookCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const portrait = layout !== "landscape";
  const bookConfig = section.book;
  const pageWidth = layout === "portrait-small"
    ? bookConfig?.mobilePageWidth ?? 333
    : layout === "portrait-large"
      ? bookConfig?.portraitPageWidth ?? 527
      : bookConfig?.pageWidth ?? 510;
  const pageHeight = layout === "portrait-small"
    ? bookConfig?.mobilePageHeight ?? 592
    : layout === "portrait-large"
      ? bookConfig?.portraitPageHeight ?? 724
      : bookConfig?.pageHeight ?? 686;
  const events = section.events.map((event) => displayEvent(event, locale));
  const labels = section.labels ?? {};

  const setBackCoverTurning = useCallback((turning: boolean) => {
    hostRef.current
      ?.querySelector(".wedding-book-back-cover")
      ?.classList.toggle("is-turning", turning);
  }, []);

  const handleInit = useCallback(() => {
    hostRef.current?.querySelector(".wedding-flipbook-root")?.classList.add("is-ready");
    setBackCoverTurning(false);
    const pageFlip = pageFlipRef.current?.pageFlip();
    if (pageFlip) onPageChange(pageFlip.getCurrentPageIndex());
    onReady();
  }, [onPageChange, onReady, pageFlipRef, setBackCoverTurning]);

  const handleFlip = useCallback((event: FlipEvent) => {
    setBackCoverTurning(false);
    onFlipStateChange(false);
    if (typeof event.data === "number") onPageChange(event.data);
  }, [onFlipStateChange, onPageChange, setBackCoverTurning]);

  const handleChangeState = useCallback((event: FlipEvent) => {
    const flipping = event.data === "flipping";
    setBackCoverTurning(flipping);
    onFlipStateChange(flipping);
  }, [onFlipStateChange, setBackCoverTurning]);

  return (
    <div
      ref={hostRef}
      className="wedding-flipbook-host"
      role="region"
      aria-label={labels.bookRegion ?? "Interactive wedding functions book. Turn pages using the controls or swipe."}
      tabIndex={0}
    >
      <HTMLFlipBook
        ref={pageFlipRef}
          className={`wedding-flipbook-root wedding-flipbook-root--${layout}`}
          style={{}}
          size="stretch"
        width={pageWidth}
        height={pageHeight}
        minWidth={Math.max(250, Math.round(pageWidth * 0.72))}
        maxWidth={pageWidth}
        minHeight={layout === "landscape"
          ? Math.max(280, Math.round(pageHeight * 0.44))
          : Math.max(350, Math.round(pageHeight * 0.68))}
        maxHeight={pageHeight}
        drawShadow
        flippingTime={!motionAllowed() ? 1 : bookConfig?.flippingTime ?? 900}
        usePortrait={portrait}
        startPage={0}
        startZIndex={0}
        autoSize={false}
        maxShadowOpacity={bookConfig?.maxShadowOpacity ?? 0.34}
        showCover
        mobileScrollSupport
        clickEventForward
        useMouseEvents
        swipeDistance={30}
        showPageCorners
        disableFlipByClick
        onFlip={handleFlip}
        onChangeState={handleChangeState}
        onInit={handleInit}
      >
      <BookCover section={section} locale={locale} />
      <BookIntroPage section={section} />
      <BookIndexPage section={section} locale={locale} />
      {events.flatMap((event, index) => (
        [
            <EventCard
              key={`${event.id}-photo`}
              event={event}
              index={index}
              total={events.length}
              labels={labels}
              locale={locale}
              texture={section.bookTexture}
              layout="photo"
              isLast={index === events.length - 1}
            />,
            <EventCard
              key={`${event.id}-details`}
              event={event}
              index={index}
              total={events.length}
              labels={labels}
              locale={locale}
              texture={section.bookTexture}
              layout="details"
              isLast={index === events.length - 1}
            />,
          ]
      ))}
      <BookBackCover section={section} locale={locale} />
          </HTMLFlipBook>
    </div>
  );
});

export default function BookFlip({ section }: { section: EventsSection }) {
  const { locale } = useInvitation();
  const [layout, setLayout] = useState<BookLayout | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const pageFlipRef = useRef<FlipBookHandle | null>(null);
  const pendingOpenRef = useRef(false);
  const closingBookRef = useRef(false);
  const flippingRef = useRef(false);
  const closeStepFrameRef = useRef<number | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const eventCount = section.events.length;
  const pageCount = eventCount * 2 + 4;
  // A closed book occupies one half of the two-page spread. The pose lets CSS
  // slide it to centre in step with the turn (set directly to avoid re-renders).
  const setPose = useCallback((page: number) => {
    const stage = stageRef.current;
    if (stage) stage.dataset.pose = page <= 0 ? "front" : page >= pageCount - 1 ? "back" : "open";
  }, [pageCount]);
  const isEnd = currentPage >= pageCount - 1;
  const activeEventIndex = Math.max(
    0,
    Math.min(eventCount - 1, Math.floor(Math.max(0, currentPage - 3) / 2)),
  );

  useEffect(() => {
    const updateLayout = () => setLayout(getLayout());
    updateLayout();
    window.addEventListener("resize", updateLayout, { passive: true });
    return () => {
      window.removeEventListener("resize", updateLayout);
      if (closeStepFrameRef.current !== null) {
        cancelAnimationFrame(closeStepFrameRef.current);
        closeStepFrameRef.current = null;
      }
    };
  }, []);

  const onPageChange = useCallback((page: number) => {
    setCurrentPage(page);
    setPose(page);
    if (!closingBookRef.current) return;
    if (page === 0) {
      flippingRef.current = false;
      closingBookRef.current = false;
      if (closeStepFrameRef.current !== null) {
        cancelAnimationFrame(closeStepFrameRef.current);
        closeStepFrameRef.current = null;
      }
      return;
    }
    if (closeStepFrameRef.current !== null) {
      cancelAnimationFrame(closeStepFrameRef.current);
    }
    closeStepFrameRef.current = requestAnimationFrame(() => {
      closeStepFrameRef.current = null;
      if (!closingBookRef.current) return;
      const pageFlip = pageFlipRef.current?.pageFlip();
      if (pageFlip && pageFlip.getCurrentPageIndex() > 0) {
        flippingRef.current = true;
        if (pageFlip.getCurrentPageIndex() <= 2) setPose(0);
        flipBackward(pageFlip);
      }
    });
  }, [setPose]);

  const openBook = useCallback(() => {
    if (flippingRef.current || closingBookRef.current || pendingOpenRef.current) return;
    const pageFlip = pageFlipRef.current?.pageFlip();
    if (pageFlip) {
      if (pageFlip.getCurrentPageIndex() !== 0) return;
      flippingRef.current = true;
      setPose(1);
      pageFlip.flipNext();
    } else {
      pendingOpenRef.current = true;
    }
  }, [setPose]);

  const onReady = useCallback(() => {
    if (!pendingOpenRef.current) return;
    const pageFlip = pageFlipRef.current?.pageFlip();
    if (!pageFlip || flippingRef.current || closingBookRef.current) return;
    pendingOpenRef.current = false;
    if (pageFlip.getCurrentPageIndex() !== 0) return;
    flippingRef.current = true;
    setPose(1);
    pageFlip.flipNext();
  }, [setPose]);

  const previousPage = useCallback(() => {
    const pageFlip = pageFlipRef.current?.pageFlip();
    if (
      !pageFlip ||
      flippingRef.current ||
      closingBookRef.current ||
      pageFlip.getCurrentPageIndex() <= 0
    ) return;
    flippingRef.current = true;
    setPose(pageFlip.getCurrentPageIndex() <= 2 ? 0 : 1);
    flipBackward(pageFlip);
  }, [setPose]);
  const nextPage = useCallback(() => {
    const pageFlip = pageFlipRef.current?.pageFlip();
    if (
      !pageFlip ||
      flippingRef.current ||
      closingBookRef.current ||
      pageFlip.getCurrentPageIndex() >= pageCount - 1
    ) return;
    flippingRef.current = true;
    setPose(pageFlip.getCurrentPageIndex() + 2 >= pageCount - 1 ? pageCount - 1 : 1);
    pageFlip.flipNext();
  }, [pageCount, setPose]);
  const closeBook = useCallback(() => {
    if (closingBookRef.current || flippingRef.current) return;
    const pageFlip = pageFlipRef.current?.pageFlip();
    if (!pageFlip || pageFlip.getCurrentPageIndex() === 0) return;
    closingBookRef.current = true;
    flippingRef.current = true;
    setPose(pageFlip.getCurrentPageIndex() <= 2 ? 0 : 1);
    flipBackward(pageFlip);
  }, [setPose]);

  const handleBookNavigation = useCallback((event: Event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const direction = target.closest<HTMLElement>("[data-book-nav]")?.dataset.bookNav;
    if (!direction) return;
    event.preventDefault();
    const pageFlip = pageFlipRef.current?.pageFlip();
    if (!pageFlip) {
      if (direction === "next" && currentPage === 0) openBook();
      return;
    }

    if (direction === "next") {
      if (pageFlip.getCurrentPageIndex() === 0) openBook();
      else nextPage();
    } else if (direction === "previous") {
      previousPage();
    } else if (direction === "close") {
      closeBook();
    }
  }, [closeBook, currentPage, nextPage, openBook, previousPage]);

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const target = event.target;
    if (
      target instanceof HTMLElement &&
      target.closest('[data-book-nav="close"]') &&
      (event.key === "Enter" || event.key === " ")
    ) {
      event.preventDefault();
      closeBook();
      return;
    }
    if (target instanceof HTMLElement && target.closest("a, button, input, textarea, select")) return;
    if (event.key === "ArrowRight" && !isEnd) {
      event.preventDefault();
      if (currentPage === 0) openBook();
      else nextPage();
    } else if (event.key === "ArrowLeft" && currentPage > 0) {
      event.preventDefault();
      previousPage();
    } else if (event.key === "Escape" && currentPage > 0) {
      event.preventDefault();
      closeBook();
    }
  };

  const onFlipStateChange = useCallback((flipping: boolean) => {
    flippingRef.current = flipping;
  }, []);

  useEffect(() => {
    window.addEventListener("click", handleBookNavigation, true);
    return () => window.removeEventListener("click", handleBookNavigation, true);
  }, [handleBookNavigation]);

  return (
    <section
      id={section.id}
      className="section-shell section-divider-both wedding-events-section"
      style={sectionStyle(section)}
      aria-label={fill(section.title, undefined, locale)}
      onKeyDown={handleKeyDown}
      tabIndex={-1}
    >
      <DecorationLayer decorations={section.decorations} />
      <div className="wedding-events-layout">
        <div
          ref={stageRef}
          className="wedding-book-stage"
          data-pose="front"
          style={{ "--book-turn": `${section.book?.flippingTime ?? 900}ms` } as CSSProperties}
        >
          {layout ? (
            <FlipbookCanvas
              key={layout}
              section={section}
              locale={locale}
              layout={layout}
              pageFlipRef={pageFlipRef}
              onPageChange={onPageChange}
              onReady={onReady}
              onFlipStateChange={onFlipStateChange}
            />
          ) : (
            <div className="wedding-book-placeholder">
              <BookCover section={section} locale={locale} />
            </div>
          )}
        </div>
        <nav className="wedding-book-navigation" aria-label={section.labels?.bookRegion ?? "Wedding function book pages"}>
          <button
            type="button"
            className="wedding-book-navigation__arrow"
            onClick={currentPage === 0 ? undefined : previousPage}
            disabled={currentPage === 0}
            aria-label={section.labels?.previousPage ?? "Previous book page"}
          >
            <MoveLeft aria-hidden="true" size={20} />
          </button>
          <p aria-live="polite" aria-atomic="true">
            <span>{String(activeEventIndex + 1).padStart(2, "0")}</span>
            <span className="wedding-book-navigation__slash">/</span>
            <span>{String(eventCount).padStart(2, "0")}</span>
          </p>
          <button
            type="button"
            className="wedding-book-navigation__arrow"
            onClick={isEnd ? undefined : currentPage === 0 ? openBook : nextPage}
            disabled={isEnd}
            aria-label={currentPage === 0
              ? section.labels?.openBook ?? "Open wedding functions book"
              : section.labels?.nextPage ?? "Next book page"}
          >
            <MoveRight aria-hidden="true" size={20} />
          </button>
        </nav>
      </div>
    </section>
  );
}
