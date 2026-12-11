"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { A11y, EffectCreative, Keyboard, Navigation } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";
import "swiper/css";
import "swiper/css/effect-creative";
import type { GallerySection as GalleryConfig } from "@/types/wedding";
import { motionAllowed, registerGsap, ScrollTrigger } from "@/lib/animations";
import { sectionStyle } from "@/lib/wedding-config";
import Reveal from "@/components/animations/RevealAnimation";
import Media from "@/components/common/Media";
import DecorationLayer from "@/components/common/DecorationLayer";
import SectionHeading from "@/components/common/SectionHeading";

const two = (n: number) => String(n).padStart(2, "0");

export default function GallerySection({ section }: { section: GalleryConfig }) {
  const images = section.images ?? [];
  const root = useRef<HTMLElement>(null);
  const swiperRef = useRef<SwiperType | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const activeRef = useRef(0);
  const [active, setActive] = useState(0);
  const [opened, setOpened] = useState<number | null>(null);
  const [mobile, setMobile] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 767px)");
    const update = () => setMobile(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const element = root.current;
    if (!element || images.length < 2 || !motionAllowed()) return;
    registerGsap();
    const trigger = ScrollTrigger.create({
      trigger: element,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        const index = Math.min(images.length - 1, Math.floor(self.progress * images.length));
        if (index !== activeRef.current) {
          activeRef.current = index;
          setActive(index);
          swiperRef.current?.slideTo(index, 500);
        }
      },
    });
    return () => trigger.kill();
  }, [images.length]);

  useEffect(() => {
    if (opened === null) {
      triggerRef.current?.focus();
      triggerRef.current = null;
      return;
    }

    document.documentElement.classList.add("is-modal");
    closeButtonRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpened(null);
      if (event.key === "ArrowRight") {
        event.preventDefault();
        setOpened((i) => Math.min(images.length - 1, (i ?? 0) + 1));
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        setOpened((i) => Math.max(0, (i ?? 0) - 1));
      }
      if (event.key !== "Tab") return;

      const dialog = dialogRef.current;
      if (!dialog) return;
      const focusable = dialog.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) {
        event.preventDefault();
        dialog.focus();
      } else if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.classList.remove("is-modal");
      window.removeEventListener("keydown", onKey);
    };
  }, [opened, images.length]);

  if (images.length === 0) return null;

  const captions = images[active]?.caption;

  return (
    <section
      ref={root}
      id={section.id}
      style={sectionStyle(section)}
      className={`section-divider-both gallery-scroll-section relative h-[424svh] overflow-visible ${section.className ?? ""}`}
    >
      <div className="gallery-stage sticky top-0 flex h-[100svh] flex-col overflow-hidden">
        <DecorationLayer decorations={section.decorations} />
        <Reveal animation={section.animation} className="relative z-10 px-6">
          <SectionHeading eyebrow={section.eyebrow} title={section.title} subtitle={section.subtitle} />
        </Reveal>

        <div className="gallery-viewport relative z-10 flex min-h-0 flex-1 items-center">
          <Swiper
            className="gallery-swiper !w-full !overflow-visible !px-0 !py-4"
            modules={[EffectCreative, Keyboard, Navigation, A11y]}
            effect="creative"
            creativeEffect={{
              limitProgress: 2,
              perspective: true,
              prev: mobile
                ? { translate: ["-7%", -54, -100], rotate: [0, 0, -2], scale: 0.88, opacity: 0.72 }
                : { translate: ["-22%", 12, -90], rotate: [0, 0, -5], scale: 0.82, opacity: 0.7 },
              next: mobile
                ? { translate: ["7%", 70, -100], rotate: [0, 0, 2], scale: 0.88, opacity: 0.72 }
                : { translate: ["22%", 12, -90], rotate: [0, 0, 5], scale: 0.82, opacity: 0.7 },
            }}
            grabCursor
            centeredSlides
            slidesPerView={1}
            spaceBetween={mobile ? -48 : -90}
            speed={650}
            rewind
            keyboard={{ enabled: true, onlyInViewport: true }}
            a11y={{ enabled: true }}
            onSwiper={(instance) => {
              swiperRef.current = instance;
              instance.slideTo(activeRef.current, 0);
            }}
            onSlideChange={(instance) => {
              activeRef.current = instance.realIndex;
              setActive(instance.realIndex);
            }}
          >
            {images.map((image, index) => (
              <SwiperSlide key={`${image.src}-${index}`}>
                <button
                  type="button"
                  onClick={(event) => {
                    triggerRef.current = event.currentTarget;
                    setOpened(index);
                  }}
                  aria-label={`Open photo ${index + 1}`}
                  className="gallery-photo-frame relative mx-auto block aspect-[4/5] overflow-hidden rounded-[1.35rem] bg-card"
                >
                  <Media
                    src={image.src}
                    alt={image.alt ?? `Photo ${index + 1}`}
                    sizes="(min-width: 768px) 370px, 72vw"
                    priority={index === 0}
                    className="object-cover"
                  />
                </button>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>

        <div className="relative z-10 flex flex-col items-center gap-3 px-6 pb-5 text-center">
          {captions && <p className="max-w-sm text-sm text-muted italic">{captions}</p>}
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => swiperRef.current?.slidePrev()}
              aria-label="Previous photo"
              className="grid h-11 w-11 place-items-center rounded-full border border-secondary/60 text-primary transition active:scale-95"
            >
              <ChevronLeft size={20} />
            </button>
            <p className="min-w-[5.5rem] text-sm tracking-[0.3em] text-primary tabular-nums" aria-live="polite">
              {two(active + 1)} / {two(images.length)}
            </p>
            <button
              type="button"
              onClick={() => swiperRef.current?.slideNext()}
              aria-label="Next photo"
              className="grid h-11 w-11 place-items-center rounded-full border border-secondary/60 text-primary transition active:scale-95"
            >
              <ChevronRight size={20} />
            </button>
          </div>
          {section.scrollLabel && (
            <p className="text-[0.65rem] tracking-[0.35em] text-muted uppercase">{section.scrollLabel}</p>
          )}
        </div>
      </div>

      {opened !== null && (
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          data-lenis-prevent
          aria-label={`Photo ${opened + 1}`}
          tabIndex={-1}
          className="gallery-lightbox fixed inset-0 z-[80] flex items-center justify-center bg-black/90 p-5"
          onClick={() => setOpened(null)}
        >
          <button
            ref={closeButtonRef}
            type="button"
            aria-label="Close photo"
            onClick={() => setOpened(null)}
            className="absolute top-5 right-5 grid h-11 w-11 place-items-center rounded-full bg-white/15 text-white"
          >
            <X size={20} />
          </button>
          <button
            type="button"
            aria-label="Previous photo"
            onClick={(event) => {
              event.stopPropagation();
              setOpened((i) => Math.max(0, (i ?? 0) - 1));
            }}
            className="absolute left-3 z-10 grid h-11 w-11 place-items-center rounded-full bg-white/15 text-white sm:left-8"
          >
            <ChevronLeft size={24} />
          </button>
          <div className="relative h-[82svh] w-full max-w-3xl" onClick={(event) => event.stopPropagation()}>
            <Media
              src={images[opened].src}
              alt={images[opened].alt ?? `Photo ${opened + 1}`}
              sizes="(min-width: 768px) 768px, 100vw"
              className="object-contain"
            />
          </div>
          <button
            type="button"
            aria-label="Next photo"
            onClick={(event) => {
              event.stopPropagation();
              setOpened((i) => Math.min(images.length - 1, (i ?? 0) + 1));
            }}
            className="absolute right-3 z-10 grid h-11 w-11 place-items-center rounded-full bg-white/15 text-white sm:right-8"
          >
            <ChevronRight size={24} />
          </button>
        </div>
      )}
    </section>
  );
}
