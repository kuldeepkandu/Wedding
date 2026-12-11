"use client";

import { motion, useReducedMotion } from "motion/react";
import { CiMusicNote1 } from "react-icons/ci";
import { TbMusicOff } from "react-icons/tb";
import { getWedding } from "@/lib/wedding-config";
import { useInvitation } from "./InvitationContext";

export default function MusicToggle() {
  const { locale, opened, musicAvailable, playing, toggleMusic } = useInvitation();
  const prefersReducedMotion = useReducedMotion();
  const music = getWedding(locale).music;

  if (!opened || !musicAvailable) return null;

  const play = music.labels?.play ?? "Play music";
  const pause = music.labels?.pause ?? "Pause music";

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1.2, duration: 0.6 }}
      className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-[60]"
    >
      <button
        type="button"
        onClick={toggleMusic}
        aria-label={playing ? pause : play}
        aria-pressed={playing}
        className="relative isolate grid h-11 w-11 place-items-center rounded-full border border-white/60 bg-[#f1dadd] text-[#3d2528] shadow-sm transition hover:bg-[#f7e9ea] active:scale-95"
      >
        {playing && !prefersReducedMotion && [0, 1].map((wave) => (
          <motion.span
            key={wave}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 rounded-full border border-primary/55"
            initial={{ scale: 0.9, opacity: 0.7 }}
            animate={{ scale: 1.9, opacity: 0 }}
            transition={{
              duration: 1.6,
              delay: wave * 0.8,
              repeat: Infinity,
              ease: "easeOut",
            }}
          />
        ))}
        <span className="relative z-10">
        {playing && !prefersReducedMotion ? (
          <motion.span
            animate={{ rotate: [-8, 8, -8], y: [0, -1.5, 0] }}
            transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut" }}
          >
            <CiMusicNote1 size={22} />
          </motion.span>
        ) : (
          playing ? <CiMusicNote1 size={22} /> : <TbMusicOff size={20} />
        )}
        </span>
      </button>
    </motion.div>
  );
}
