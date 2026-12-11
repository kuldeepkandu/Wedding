"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { gsap, motionAllowed, registerGsap } from "@/lib/animations";
import type { DecorationConfig, DecorationPosition } from "@/types/wedding";
import Media from "./Media";

type DecorationStyle = CSSProperties & {
  [key: `--decoration-${string}`]: string | number | undefined;
};

function positionVariables(
  desktop: DecorationPosition = {},
  mobile: DecorationPosition = {},
): DecorationStyle {
  const keys = ["top", "right", "bottom", "left", "width", "height"] as const;
  const style: Record<string, string | undefined> = {};
  for (const key of keys) {
    style[`--decoration-${key}`] = desktop[key];
    style[`--decoration-mobile-${key}`] = mobile[key];
  }
  return style as DecorationStyle;
}

function DecorativeImage({
  decoration,
  index,
}: {
  decoration: DecorationConfig;
  index: number;
}) {
  const style = {
    ...positionVariables(decoration.position?.desktop, decoration.position?.mobile),
    zIndex: decoration.zIndex ?? 1,
    opacity: decoration.opacity ?? 1,
    top: decoration.animation?.type === "fall" ? "0" : undefined,
    left: decoration.animation?.type === "fall" ? "0" : undefined,
  } as DecorationStyle;

  return (
    <span
      data-decoration={decoration.id}
      data-decoration-index={index}
      data-decoration-type={decoration.animation?.type}
      data-decoration-duration={decoration.animation?.duration}
      data-decoration-delay={decoration.animation?.delay}
      data-decoration-stagger={decoration.animation?.stagger}
      data-decoration-drift={decoration.animation?.drift}
      data-decoration-rotation={decoration.animation?.rotation}
      data-decoration-amplitude={decoration.animation?.amplitude}
      data-decoration-repeat={decoration.animation?.repeat}
      data-decoration-ease={decoration.animation?.ease}
      style={style}
      className={`decoration-item ${decoration.positionMode === "fixed" ? "fixed" : "absolute"} ${decoration.animation?.type === "fall" ? "decoration-particle" : ""}`}
    >
      <span className="decoration-motion absolute inset-0">
        {decoration.src && (
          <Media
            src={decoration.src}
            alt={decoration.alt ?? ""}
            sizes="(max-width: 767px) 25vw, 15vw"
            className={`object-${decoration.fit ?? "contain"} ${decoration.flipX ? "scale-x-[-1]" : ""} ${decoration.flipY ? "scale-y-[-1]" : ""} ${decoration.animation?.type === "fly" ? "drop-shadow-sm" : ""}`}
          />
        )}
      </span>
    </span>
  );
}

export default function DecorationLayer({
  decorations = [],
  global = false,
}: {
  decorations?: DecorationConfig[];
  global?: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [mobile, setMobile] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 767px)");
    const update = () => setMobile(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (!motionAllowed()) return;

    registerGsap();
    const ctx = gsap.context(() => {
      el.querySelectorAll<HTMLElement>("[data-decoration]").forEach((item) => {
        const type = item.dataset.decorationType;
        const duration = Number(item.dataset.decorationDuration) || 4;
        const delay = Number(item.dataset.decorationDelay) || 0;
        const index = Number(item.dataset.decorationIndex) || 0;
        const amplitude = Number(item.dataset.decorationAmplitude) || 10;
        const repeat = item.dataset.decorationRepeat
          ? Number(item.dataset.decorationRepeat)
          : -1;
        const ease = item.dataset.decorationEase || "sine.inOut";
        const motion = item.querySelector<HTMLElement>(".decoration-motion");
        if (!motion) return;

        if (type === "fall") {
          const drift = Number(item.dataset.decorationDrift) || 90;
          const rotation = Number(item.dataset.decorationRotation) || 360;
          const particleDuration = duration + (index % 5) * 0.35;
          const stagger = Number(item.dataset.decorationStagger) || 0.4;
          const fall = gsap.timeline({
            delay: delay + index * stagger + gsap.utils.random(0, 0.8),
            repeat,
            repeatRefresh: true,
          });
          fall.fromTo(
            item,
            {
              x: () => gsap.utils.random(0, window.innerWidth),
              y: -70,
              rotation: () => gsap.utils.random(-35, 35),
              scale: () => gsap.utils.random(0.65, 1.05),
              opacity: 0,
            },
            {
              x: () => `+=${gsap.utils.random(-drift, drift)}`,
              y: () => window.innerHeight + 80,
              rotation: () => `+=${gsap.utils.random(rotation * 0.7, rotation * 1.3)}`,
              duration: particleDuration,
              ease: "none",
            },
            0,
          );
          fall.to(item, { opacity: 0.86, duration: 0.65, ease: "power1.out" }, 0.1);
          fall.to(
            item,
            { opacity: 0, duration: particleDuration - 0.75, ease: "sine.inOut" },
            0.75,
          );
        } else if (type === "fly") {
          gsap.fromTo(
            item,
            {
              x: "-12vw",
              y: () => gsap.utils.random(-window.innerHeight * 0.1, window.innerHeight * 0.55),
              scale: () => gsap.utils.random(0.72, 1.08),
              rotation: () => gsap.utils.random(-8, 8),
            },
            {
              x: "112vw",
              y: () => gsap.utils.random(-window.innerHeight * 0.08, window.innerHeight * 0.55),
              duration: () => gsap.utils.random(duration * 0.8, duration * 1.2),
              delay: delay + index * gsap.utils.random(0.9, 2.1),
              repeat,
              ease: "none",
              repeatRefresh: true,
            },
          );
        } else if (type === "rise") {
          gsap.fromTo(
            item,
            { y: "20vh", opacity: 0, scale: 0.7 },
            {
              y: "-110vh",
              x: index % 2 ? 34 : -34,
              opacity: 0,
              scale: 1.15,
              duration,
              delay: delay + index * (Number(item.dataset.decorationStagger) || 0.9),
              repeat,
              ease: "none",
              repeatRefresh: true,
            },
          );
        } else if (type === "float" || type === "bob") {
          gsap.fromTo(
            motion,
            { y: -amplitude / 2 },
            { y: amplitude / 2, duration, delay, repeat, yoyo: true, ease },
          );
        } else if (type === "sway") {
          gsap.fromTo(
            motion,
            { rotation: -amplitude },
            { rotation: amplitude, duration, delay, repeat, yoyo: true, ease },
          );
        }
      });

      el.querySelectorAll<HTMLElement>("[data-decoration-sprite]").forEach((sprite) => {
        const duration = Number(sprite.dataset.spriteDuration) || 0.7;
        gsap.fromTo(
          sprite,
          { backgroundPosition: "0% 0%" },
          {
            backgroundPosition: "100% 0%",
            duration,
            repeat: -1,
            ease: `steps(${Number(sprite.dataset.spriteFrames) || 6})`,
          },
        );
      });
    }, el);

    // Looping decorations only run while their section is near the screen.
    const observer = global
      ? null
      : new IntersectionObserver(
          ([entry]) => ctx.getTweens().forEach((tween: gsap.core.Tween) => tween.paused(!entry?.isIntersecting)),
          { rootMargin: "25% 0px" },
        );
    observer?.observe(el);

    return () => {
      observer?.disconnect();
      ctx.revert();
    };
  }, [decorations, mobile, global]);

  if (decorations.length === 0) return null;

  return (
    <div
      ref={root}
      aria-hidden="true"
      className={`decoration-layer pointer-events-none ${global ? "decoration-layer-global" : "absolute inset-0"}`}
    >
      {decorations.map((decoration) =>
        Array.from({ length: mobile ? (decoration.mobileCount ?? decoration.count ?? 1) : (decoration.count ?? 1) }, (_, index) =>
          decoration.spriteFrames ? (
            <span
              key={`${decoration.id}-${index}`}
              className={`decoration-item decoration-sprite ${decoration.positionMode === "fixed" ? "fixed" : "absolute"}`}
              style={{
                ...positionVariables(decoration.position?.desktop, decoration.position?.mobile),
                zIndex: decoration.zIndex ?? 1,
                left: decoration.animation?.type === "fall" ? `${(index * 37 + 13) % 100}%` : `${index * 15}%`,
                top: decoration.position?.desktop?.top ?? "auto",
              }}
              data-decoration={decoration.id}
              data-decoration-type={decoration.animation?.type}
              data-decoration-duration={decoration.animation?.duration}
              data-decoration-delay={decoration.animation?.delay}
              data-decoration-index={index}
              data-decoration-repeat={decoration.animation?.repeat}
              data-decoration-ease={decoration.animation?.ease}
            >
              <span
                className="decoration-sprite-frame decoration-motion absolute inset-0"
                style={{ backgroundImage: decoration.src ? `url("${decoration.src}")` : undefined }}
                data-decoration-sprite
                data-sprite-frames={decoration.spriteFrames}
                data-sprite-duration={decoration.animation?.duration ?? 0.7}
              />
            </span>
          ) : (
            <DecorativeImage key={`${decoration.id}-${index}`} decoration={decoration} index={index} />
          ),
        ),
      )}
    </div>
  );
}
