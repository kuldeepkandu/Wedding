"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { ChevronDown } from "lucide-react";
import type { SaveTheDateSection } from "@/types/wedding";
import { gsap, motionAllowed } from "@/lib/animations";
import { countdownTarget, fill, formatDate, getWedding, sectionStyle } from "@/lib/wedding-config";
import Reveal from "@/components/animations/RevealAnimation";
import Media from "@/components/common/Media";
import DecorationLayer from "@/components/common/DecorationLayer";
import Ornament from "../common/Ornament";
import { useInvitation } from "@/components/common/InvitationContext";

const PULL_DISTANCE = 96;

interface Remaining {
  d: number;
  h: number;
  m: number;
  s: number;
}

function useCountdown(target: string): Remaining | null {
  const [value, setValue] = useState<Remaining | null>(null);
  useEffect(() => {
    const end = new Date(target).getTime();
    const tick = () => {
      const diff = Math.max(0, end - Date.now());
      setValue({
        d: Math.floor(diff / 864e5),
        h: Math.floor((diff % 864e5) / 36e5),
        m: Math.floor((diff % 36e5) / 6e4),
        s: Math.floor((diff % 6e4) / 1e3),
      });
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [target]);
  return value;
}

const pad = (n: number | undefined) => String(n ?? 0).padStart(2, "0");

export default function SaveTheDate({ section }: { section: SaveTheDateSection }) {
  const { locale } = useInvitation();
  const wedding = getWedding(locale);
  const [revealed, setRevealed] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const seal = useRef<HTMLDivElement>(null);
  const handle = useRef<HTMLButtonElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const celebrationLayer = useRef<HTMLDivElement>(null);
  const leftDoor = useRef<HTMLDivElement>(null);
  const rightDoor = useRef<HTMLDivElement>(null);
  const drag = useRef({ active: false, startY: 0, pointerId: -1, moved: false });
  const suppressClick = useRef(false);
  const remaining = useCountdown(countdownTarget(locale));
  const labels = section.unitLabels ?? ["Days", "Hours", "Minutes", "Seconds"];

  const reveal = useCallback(() => {
    if (revealed) return;
    setRevealed(true);
    if (
      motionAllowed() &&
      section.celebrationPetalImage &&
      (section.celebrationPetalCount ?? 0) > 0
    ) {
      setCelebrating(true);
    }
    gsap.killTweensOf(handle.current);
    if (!motionAllowed()) {
      gsap.set([leftDoor.current, rightDoor.current, handle.current], { autoAlpha: 0 });
      return;
    }
    gsap
      .timeline()
      .to(leftDoor.current, { xPercent: -105, duration: 1.15, ease: "power3.inOut" }, 0)
      .to(rightDoor.current, { xPercent: 105, duration: 1.15, ease: "power3.inOut" }, 0)
      .to(seal.current, { autoAlpha: 0, duration: 0.3 }, 0.85);
    gsap.to(handle.current, { autoAlpha: 0, duration: 0.3 });
  }, [revealed, section.celebrationPetalCount, section.celebrationPetalImage]);

  useEffect(() => {
    const layer = celebrationLayer.current;
    const frameElement = frame.current;
    if (!celebrating || !layer || !frameElement || !motionAllowed()) return;

    const bounds = frameElement.getBoundingClientRect();
    const layerBounds = layer.getBoundingClientRect();
    const originX = bounds.left + bounds.width / 2 - layerBounds.left;
    const originY = bounds.top + bounds.height / 2 - layerBounds.top;
    const context = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-celebration-petal]").forEach((petal) => {
        const burstX = originX + gsap.utils.random(-window.innerWidth * 0.4, window.innerWidth * 0.4);
        const burstY = originY - gsap.utils.random(90, Math.min(window.innerHeight * 0.32, 280));
        gsap
          .timeline({ delay: gsap.utils.random(0, 0.35) })
          .fromTo(
            petal,
            {
              x: originX,
              y: originY,
              rotation: () => gsap.utils.random(-35, 35),
              scale: 0.35,
              opacity: 0,
            },
            {
              x: burstX,
              y: burstY,
              rotation: () => `+=${gsap.utils.random(100, 240)}`,
              scale: () => gsap.utils.random(0.75, 1.2),
              opacity: 0.95,
              duration: 0.75,
              ease: "power2.out",
            },
          )
          .to(
            petal,
            {
              x: burstX + gsap.utils.random(-100, 100),
              y: layer.clientHeight + 60,
              rotation: () => `+=${gsap.utils.random(240, 680)}`,
              opacity: 0,
              duration: () => gsap.utils.random(2.4, 3.5),
              ease: "power1.in",
            },
            "-=0.1",
          );
      });
    }, layer);
    const timeout = window.setTimeout(() => setCelebrating(false), 4800);

    return () => {
      window.clearTimeout(timeout);
      context.revert();
    };
  }, [celebrating]);

  const onDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (revealed || (e.pointerType === "mouse" && e.button !== 0)) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    gsap.killTweensOf(handle.current);
    drag.current = { active: true, startY: e.clientY, pointerId: e.pointerId, moved: false };
  };

  const onMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (!drag.current.active || drag.current.pointerId !== e.pointerId) return;
    const dy = Math.max(0, e.clientY - drag.current.startY);
    if (dy > 8) drag.current.moved = true;
    if (motionAllowed()) gsap.set(handle.current, { y: Math.min(dy, PULL_DISTANCE) });
    if (dy >= PULL_DISTANCE) {
      drag.current.active = false;
      suppressClick.current = true;
      reveal();
    }
  };

  const onUp = (e: PointerEvent<HTMLButtonElement>) => {
    if (drag.current.pointerId !== e.pointerId) return;
    if (!drag.current.active) {
      drag.current.pointerId = -1;
      if (suppressClick.current) {
        window.setTimeout(() => {
          suppressClick.current = false;
        }, 0);
      }
      return;
    }
    const dy = Math.max(0, e.clientY - drag.current.startY);
    const moved = drag.current.moved;
    drag.current.active = false;
    drag.current.pointerId = -1;
    if (moved) {
      suppressClick.current = true;
      window.setTimeout(() => {
        suppressClick.current = false;
      }, 0);
    }
    if (dy >= PULL_DISTANCE) {
      reveal();
      return;
    }
    if (motionAllowed()) {
      gsap.to(handle.current, { y: 0, duration: 0.6, ease: "elastic.out(1, 0.6)" });
    }
  };

  const onCancel = () => {
    if (!drag.current.active) return;
    drag.current.active = false;
    drag.current.pointerId = -1;
    if (drag.current.moved) {
      suppressClick.current = true;
      window.setTimeout(() => {
        suppressClick.current = false;
      }, 0);
    }
    if (motionAllowed()) {
      gsap.to(handle.current, { y: 0, duration: 0.4, ease: "power2.out" });
    }
  };

  // Keyboard / screen reader / plain tap fallback.
  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
      e.preventDefault();
      reveal();
    }
  };

  const units = [remaining?.d, remaining?.h, remaining?.m, remaining?.s];

  return (
    <section
      id={section.id}
      style={sectionStyle(section)}
      className={`section-divider-both invitation-section-spacing paper relative flex min-h-[708px] flex-col justify-center overflow-hidden px-5 sm:min-h-[769px] sm:px-6 ${section.className ?? ""}`}
    >
      <DecorationLayer decorations={section.decorations} />
      <Reveal animation={section.animation}>
        <header className="save-date-heading mx-auto max-w-2xl text-center">
          {section.eyebrow && (
            <p className="save-date-eyebrow">{fill(section.eyebrow)}</p>
          )}
          <h2 className="save-date-title">{fill(section.title)}</h2>
          {section.description && (
            <p className="save-date-description">{fill(section.description)}</p>
          )}
        </header>
      </Reveal>

      <div
        ref={frame}
        className="gold-frame relative mx-auto mt-[29px] w-full max-w-[640px] overflow-hidden rounded-[2rem] bg-card sm:mt-[46px]"
      >
        {/* Revealed content */}
        <div inert={!revealed} className="flex min-h-[15rem] flex-col items-center justify-center px-6 py-6 text-center sm:min-h-[21.125rem] sm:py-6">
          <span className="mb-1 text-[26px] leading-none" aria-hidden="true"><Ornament /></span>
          <p className="font-heading text-[10px] leading-[15px] font-bold text-primary uppercase">
            {fill(section.revealedLabel)}
          </p>
          <p className="mt-2 text-[22px] leading-[1.2] text-red-800 font-serif sm:mt-4 sm:text-[40px] sm:leading-[1.2] ">
            {formatDate(wedding.wedding.date, locale)}
          </p>
          <p className="mt-2 text-sm leading-[1.2] tracking-[0.2em] text-muted uppercase sm:mt-1 sm:leading-normal">
            {wedding.wedding.time}
          </p>

          <div className="mt-4 grid w-full max-w-[250px] grid-cols-4 gap-1 sm:mt-8 sm:max-w-[480px] sm:gap-2" role="timer" aria-live="off">
            {labels.map((label, i) => (
              <div key={label} className="flex aspect-square flex-col items-center justify-center rounded-full border border-secondary/40 bg-surface/65">
                <div className="text-lg font-semibold text-primary tabular-nums sm:text-3xl">
                  {pad(units[i])}
                </div>
                <div className="text-[0.55rem] tracking-widest text-muted uppercase">{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* The pull seal remains keyboard and tap accessible. */}
        <div ref={seal} className="absolute inset-0 z-10 overflow-hidden">
          <div
            ref={leftDoor}
            className="save-date-door absolute inset-y-0 left-0 w-1/2 border-r border-secondary/50"
            style={{ backgroundImage: section.doorImage ? `url("${section.doorImage}")` : undefined }}
          />
          <div
            ref={rightDoor}
            className="save-date-door absolute inset-y-0 right-0 w-1/2 border-l border-secondary/50"
            style={{ backgroundImage: section.doorImage ? `url("${section.doorImage}")` : undefined }}
          />
          <button
            ref={handle}
            type="button"
            data-pull-handle
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onCancel}
            onKeyDown={onKey}
            onClick={(e) => {
              if (suppressClick.current) {
                suppressClick.current = false;
                e.preventDefault();
                return;
              }
              if (e.detail > 0 && !revealed) reveal();
            }}
            aria-label={section.pullLabel ?? "Pull down or tap to reveal the date"}
            className="save-date-pull-handle absolute top-1/2 left-1/2 z-20 flex w-max -translate-x-1/2 -translate-y-1/2 touch-none cursor-grab flex-col items-center justify-center text-center active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-secondary"
          >
            {section.pullImage && (
              <span className="relative block h-32 w-32 drop-shadow-xl sm:h-40 sm:w-40">
                <Media src={section.pullImage} alt="" sizes="112px" className="object-contain" />
              </span>
            )}
            {section.sealLabel && (
              <span className="mt-4 text-xs tracking-[0.3em] text-primary uppercase">
                {section.sealLabel}
              </span>
            )}
            <span className="sr-only">{section.pullLabel}</span>
            <ChevronDown size={18} className="mt-2 animate-scroll-cue text-primary" aria-hidden="true" />
          </button>
        </div>
      </div>

      {celebrating && section.celebrationPetalImage && (
        <div
          ref={celebrationLayer}
          className="pointer-events-none absolute inset-0 z-40 overflow-hidden"
          aria-hidden="true"
        >
          {Array.from({ length: section.celebrationPetalCount ?? 24 }, (_, index) => (
            <span
              key={index}
              data-celebration-petal
              className="save-date-celebration-petal"
              style={{ backgroundImage: `url("${section.celebrationPetalImage}")` }}
            />
          ))}
        </div>
      )}
    </section>
  );
}
