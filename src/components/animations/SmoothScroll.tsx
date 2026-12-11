"use client";

import { useEffect, useRef } from "react";
import Lenis from "lenis";
import { gsap, motionAllowed, registerGsap, ScrollTrigger } from "@/lib/animations";
import { wedding } from "@/lib/wedding-config";
import { useInvitation } from "@/components/common/InvitationContext";

/** Lenis driven by GSAP's ticker so ScrollTrigger and smooth scroll never fight. */
export default function SmoothScroll() {
  const { opened } = useInvitation();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    registerGsap();
    if (!motionAllowed() || wedding.animations.smoothScroll === false) return;

    const lenis = new Lenis({
      duration: wedding.animations.scrollDuration ?? 1.2,
      smoothWheel: true,
      // Native momentum on touch devices feels best and avoids lag on mobile.
      syncTouch: false,
    });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);

    return () => {
      window.removeEventListener("load", refresh);
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (opened) lenis.start();
    else lenis.stop();
  }, [opened]);

  return null;
}
