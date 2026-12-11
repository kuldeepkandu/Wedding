"use client";

import { useEffect, useRef, useState } from "react";
import type { CoverSection } from "@/types/wedding";
import { gsap, motionAllowed } from "@/lib/animations";
import { fill } from "@/lib/wedding-config";
import Media from "@/components/common/Media";
import { useInvitation } from "@/components/common/InvitationContext";

export default function InvitationOpening({ section }: { section: CoverSection }) {
  const { opened, open, finishReveal } = useInvitation();
  const cover = useRef<HTMLButtonElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const started = useRef(false);
  const finishing = useRef(false);
  const fallbackTimer = useRef<number | null>(null);
  const [gone, setGone] = useState(opened);
  const [playingVideo, setPlayingVideo] = useState(false);
  const openingPoster = section.openingPoster ?? "/images/reference/cover-poster-2.jpg";

  useEffect(
    () => () => {
      if (fallbackTimer.current !== null) window.clearTimeout(fallbackTimer.current);
    },
    [],
  );

  const finishOpening = () => {
    if (finishing.current) return;
    finishing.current = true;
    finishReveal();
    if (fallbackTimer.current !== null) {
      window.clearTimeout(fallbackTimer.current);
      fallbackTimer.current = null;
    }
    const element = cover.current;
    if (!element || !motionAllowed()) {
      setGone(true);
      return;
    }

    gsap.to(element, {
      autoAlpha: 0,
      scale: 1.025,
      y: -8,
      duration: 0.85,
      ease: "power3.inOut",
      onComplete: () => setGone(true),
    });
  };

  const handleOpen = () => {
    if (started.current) return;
    started.current = true;
    open();

    if (!section.video || !video.current || !motionAllowed()) {
      finishOpening();
      return;
    }

    const player = video.current;
    setPlayingVideo(true);
    const videoDuration = Number.isFinite(player.duration) && player.duration > 0
      ? player.duration * 1000 + 1800
      : 10000;
    fallbackTimer.current = window.setTimeout(finishOpening, Math.max(videoDuration, 8000));
    player.play().catch((error: unknown) => {
      console.error("Could not play the invitation opening video:", error);
      finishOpening();
    });
  };

  if (gone) return null;

  return (
    <button
      ref={cover}
      type="button"
      aria-label={`${fill(section.title)}. ${section.tapLabel ?? "Open invitation"}`}
      onClick={handleOpen}
      className={`invitation-cover fixed inset-0 z-[100] flex h-dvh w-full cursor-pointer items-center justify-center overflow-hidden will-change-[opacity,transform] ${section.className ?? ""}`}
    >
      <span className="invitation-opening-backdrop" aria-hidden="true" />
      <span
        className={`invitation-opening-artwork ${playingVideo ? "invisible" : ""}`}
        aria-hidden={playingVideo}
      >
        <Media
          src={openingPoster}
          alt=""
          priority
          sizes="(max-width: 768px) 92vw, 700px"
          className="object-contain"
        />
      </span>
      {section.video && (
        <video
          ref={video}
          src={section.video}
          poster={openingPoster}
          playsInline
          muted
          preload="metadata"
          onEnded={finishOpening}
          onError={() => {
            if (!started.current) return;
            console.error("Could not load the invitation opening video.", video.current?.error);
            finishOpening();
          }}
          className={`absolute inset-0 z-20 h-full w-full object-contain ${playingVideo ? "" : "invisible"}`}
          aria-hidden="true"
        />
      )}
    </button>
  );
}
