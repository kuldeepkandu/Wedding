"use client";

import { useEffect, useRef } from "react";
import { gsap, motionAllowed, registerGsap } from "@/lib/animations";
import { wedding } from "@/lib/wedding-config";
import Media from "@/components/common/Media";

interface Props {
  src: string;
  alt?: string;
  /** Extra image height above and below the frame, as a fraction (0 - 0.3). */
  depth?: number;
  priority?: boolean;
  sizes?: string;
  className?: string;
}

export default function ParallaxImage({
  src,
  alt = "",
  depth = 0.15,
  priority,
  sizes = "100vw",
  className = "",
}: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const w = wrap.current;
    const i = inner.current;
    if (!w || !i) return;
    if (!motionAllowed() || wedding.animations.parallaxEnabled === false) return;

    registerGsap();
    const mm = gsap.matchMedia();
    mm.add({ mobile: "(max-width: 767px)" }, (ctx) => {
      const isMobile = Boolean(ctx.conditions?.mobile);
      const factor = isMobile ? (wedding.animations.mobileParallaxFactor ?? 0.5) : 1;
      // Max travel (as % of the inner element) that keeps the frame fully covered.
      const max = (depth / (1 + 2 * depth)) * 100 * factor;
      gsap.fromTo(
        i,
        { yPercent: -max },
        {
          yPercent: max,
          ease: "none",
          scrollTrigger: {
            trigger: w,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        },
      );
    });

    return () => mm.revert();
  }, [depth]);

  return (
    <div ref={wrap} className={`relative overflow-hidden ${className}`}>
      <div
        ref={inner}
        className="absolute inset-x-0 will-change-transform"
        style={{ top: `${-depth * 100}%`, height: `${(1 + 2 * depth) * 100}%` }}
      >
        <Media src={src} alt={alt} priority={priority} sizes={sizes} className="object-cover" />
      </div>
    </div>
  );
}
