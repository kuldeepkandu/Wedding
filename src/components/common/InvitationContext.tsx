"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { getWedding, hasCover, type Locale } from "@/lib/wedding-config";

interface InvitationState {
  locale: Locale;
  /** True once the cover has been tapped (or immediately when there is no cover). */
  opened: boolean;
  open: () => void;
  /** True once the opening video/cover has started to clear the page. */
  revealed: boolean;
  finishReveal: () => void;
  musicAvailable: boolean;
  playing: boolean;
  toggleMusic: () => void;
  volume: number;
  setVolume: (v: number) => void;
}

const Ctx = createContext<InvitationState | null>(null);

export function useInvitation(): InvitationState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useInvitation must be used inside InvitationProvider");
  return v;
}

export function InvitationProvider({ children, locale = "en" }: { children: ReactNode; locale?: Locale }) {
  const wedding = getWedding(locale);
  const music = wedding.music;
  const coverExists = hasCover(locale);
  const [opened, setOpened] = useState(!coverExists);
  const [revealed, setRevealed] = useState(!coverExists);
  const finishReveal = useCallback(() => setRevealed(true), []);
  const [musicAvailable, setMusicAvailable] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [volume, setVol] = useState(music.volume ?? 0.6);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Lock scrolling until the invitation is opened.
  useEffect(() => {
    const root = document.documentElement;
    root.lang = locale;
    return () => {
      root.lang = "en";
    };
  }, [locale]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("is-locked", !opened);
    return () => root.classList.remove("is-locked");
  }, [opened]);

  useEffect(() => {
    if (coverExists) {
      history.scrollRestoration = "manual";
      window.scrollTo(0, 0);
    }
  }, [coverExists]);

  // Audio element lifecycle.
  useEffect(() => {
    if (!music.enabled || !music.src) return;
    const a = new Audio();
    const startAtSeconds = Math.max(0, music.startAtSeconds ?? 0);
    a.loop = music.loop !== false && startAtSeconds === 0;
    a.preload = "metadata";
    a.volume = music.volume ?? 0.6;
    a.src = music.src;

    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onError = () => setMusicAvailable(false);
    const onLoadedMetadata = () => {
      if (startAtSeconds === 0 || a.currentTime >= startAtSeconds) return;
      if (!Number.isFinite(a.duration) || a.duration <= startAtSeconds) {
        console.error("The configured music start time is beyond the track duration.");
        setMusicAvailable(false);
        return;
      }
      a.currentTime = startAtSeconds;
    };
    const onEnded = () => {
      if (music.loop === false || startAtSeconds === 0) return;
      if (!Number.isFinite(a.duration) || a.duration <= startAtSeconds) {
        console.error("The configured music start time is beyond the track duration.");
        setMusicAvailable(false);
        return;
      }
      a.currentTime = startAtSeconds;
      a.play().catch(() => {
        /* Browser playback restrictions can prevent automatic repeat. */
      });
    };
    a.addEventListener("play", onPlay);
    a.addEventListener("pause", onPause);
    a.addEventListener("error", onError);
    a.addEventListener("loadedmetadata", onLoadedMetadata);
    a.addEventListener("ended", onEnded);

    audioRef.current = a;
    setMusicAvailable(true);

    return () => {
      a.removeEventListener("play", onPlay);
      a.removeEventListener("pause", onPause);
      a.removeEventListener("error", onError);
      a.removeEventListener("loadedmetadata", onLoadedMetadata);
      a.removeEventListener("ended", onEnded);
      a.pause();
      a.removeAttribute("src");
      a.load();
      audioRef.current = null;
    };
  }, [music.enabled, music.src, music.startAtSeconds, music.loop, music.volume]);

  const tryPlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const startAtSeconds = Math.max(0, music.startAtSeconds ?? 0);
    if (
      startAtSeconds > 0 &&
      audio.readyState >= HTMLMediaElement.HAVE_METADATA &&
      audio.currentTime < startAtSeconds &&
      Number.isFinite(audio.duration) &&
      audio.duration > startAtSeconds
    ) {
      audio.currentTime = startAtSeconds;
    }
    audio.play().catch(() => {
      /* Autoplay restrictions: the visitor can still press the music button. */
    });
  }, [music.startAtSeconds]);

  const open = useCallback(() => {
    setOpened(true);
    if (music.autoplay === true || music.startOnOpen === true) tryPlay();
  }, [music.autoplay, music.startOnOpen, tryPlay]);

  // No cover + autoplay: begin on the first real interaction.
  useEffect(() => {
    if (coverExists || music.autoplay !== true) return;
    const start = () => tryPlay();
    window.addEventListener("pointerdown", start, { once: true });
    return () => window.removeEventListener("pointerdown", start);
  }, [coverExists, music.autoplay, tryPlay]);

  const toggleMusic = useCallback(() => {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) tryPlay();
    else a.pause();
  }, [tryPlay]);

  const setVolume = useCallback((v: number) => {
    const clamped = Math.min(1, Math.max(0, v));
    setVol(clamped);
    if (audioRef.current) audioRef.current.volume = clamped;
  }, []);

  const value = useMemo(
    () => ({ locale, opened, open, revealed, finishReveal, musicAvailable, playing, toggleMusic, volume, setVolume }),
    [locale, opened, open, revealed, finishReveal, musicAvailable, playing, toggleMusic, volume, setVolume],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
