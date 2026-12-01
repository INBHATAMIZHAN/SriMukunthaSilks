import { AnimatePresence, motion } from "framer-motion";
import { Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { INTRO_LANDSCAPE, INTRO_PORTRAIT, LOGO_URL } from "@/lib/brand";

/**
 * Cinematic full-screen intro. Plays the promo film on first visit, then fades
 * away to reveal the site. Skippable at any time, with a sound toggle — plays with audio; if the
 * browser blocks that, a "Tap for sound" button restarts it with sound.
 */
export function VideoIntro() {
  const [visible, setVisible] = useState(true);
  const [muted, setMuted] = useState(false);
  const [needsTap, setNeedsTap] = useState(false);
  const [noAudio, setNoAudio] = useState(false);
  const [src, setSrc] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Portrait video for phones / portrait screens, landscape video for PC.
  useEffect(() => {
    setSrc(window.matchMedia("(orientation: portrait), (max-width: 767px)").matches ? INTRO_PORTRAIT : INTRO_LANDSCAPE);
  }, []);

  useEffect(() => {
    if (sessionStorage.getItem("sms-intro-played")) {
      setVisible(false);
      return;
    }
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  // Sound strategy: try to play WITH audio straight away (works when the browser
  // allows it). Browsers often block that on a first visit, so we then keep the
  // picture rolling muted and show a big "Tap for sound" button — one tap
  // restarts the film from the beginning with full audio.
  const fallbackMuted = () => {
    const el = videoRef.current;
    if (!el) return;
    el.muted = true;
    setMuted(true);
    setNeedsTap(true);
    void el.play().catch(() => undefined);
  };

  const enableSound = () => {
    const el = videoRef.current;
    if (!el) return;
    el.muted = false;
    el.volume = 1;
    el.currentTime = 0;
    setMuted(false);
    setNeedsTap(false);
    void el.play().catch(fallbackMuted);
  };

  // Detect a video file that has no audio track at all (nothing to unmute).
  const checkAudioTrack = () => {
    const el = videoRef.current as
      | (HTMLVideoElement & {
          webkitAudioDecodedByteCount?: number;
          mozHasAudio?: boolean;
          audioTracks?: { length: number };
        })
      | null;
    if (!el || el.paused || el.muted || el.currentTime < 1) return;
    const tracks = el.audioTracks?.length;
    const none = el.mozHasAudio === false || tracks === 0;
    if (none) {
      console.warn("[VideoIntro] This intro video has no audio track — re-export it with audio.");
      setNoAudio(true);
    }
  };

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !visible || !src) return;
    el.volume = 1;
    el.muted = false;
    setMuted(false);
    setNoAudio(false);
    const audioCheck = window.setInterval(checkAudioTrack, 1500);

    // Chrome pauses a video that is un-muted without a user gesture — catch it.
    const onPause = () => {
      if (!el.ended && !el.muted) fallbackMuted();
    };
    el.addEventListener("pause", onPause);

    void el
      .play()
      .then(() => {
        window.setTimeout(() => {
          if (el.paused && !el.ended) fallbackMuted();
        }, 700);
      })
      .catch(fallbackMuted);

    return () => {
      window.clearInterval(audioCheck);
      el.removeEventListener("pause", onPause);
    };
  }, [visible, src]);

  // Safety net: if the promo film can't load (missing/blocked asset), don't trap
  // the visitor behind a blank overlay — reveal the site automatically.
  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(() => {
      const el = videoRef.current;
      if (!el || el.readyState < 2 || el.paused) dismiss();
    }, 8000);
    return () => window.clearTimeout(timer);
  }, [visible]);


  const toggleSound = () => {
    const el = videoRef.current;
    if (!el) return;
    if (muted) return enableSound();
    const next = !muted;
    el.muted = next;
    el.volume = 1;
    setMuted(next);
    if (!next) void el.play().catch(() => undefined);
  };

  const dismiss = () => {
    sessionStorage.setItem("sms-intro-played", "1");
    document.body.style.overflow = "";
    setVisible(false);
  };


  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="intro"
          className="fixed inset-0 z-[100] bg-maroon-deep"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.06, filter: "blur(12px)" }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        >
          {src && <video
            ref={videoRef}
            key={src}
            className="h-full w-full object-cover"
            src={src}
            autoPlay
            onClick={() => muted && enableSound()}
            playsInline
            preload="auto"
            onEnded={dismiss}
            onError={dismiss}
          />}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_45%,color-mix(in_oklab,var(--maroon-deep)_85%,transparent))]" />

          <motion.div
            className="pointer-events-none absolute inset-x-0 bottom-24 flex flex-col items-center gap-3 text-center"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 1 }}
          >
            <img src={LOGO_URL} alt="Sri Mukuntha Silks" className="h-20 w-auto object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.5)]" />
            <span className="font-display text-3xl tracking-[0.35em] text-gilded uppercase sm:text-4xl">
              Sri Mukuntha
            </span>
            <span className="text-[0.65rem] tracking-[0.6em] text-cream/70 uppercase">Silks</span>
          </motion.div>

          {needsTap && !noAudio && (
            <motion.button
              onClick={enableSound}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute top-1/2 left-1/2 z-10 flex -translate-x-1/2 -translate-y-1/2 items-center gap-3 rounded-full bg-gilded px-7 py-4 text-xs font-medium tracking-[0.25em] text-maroon-deep uppercase shadow-luxe"
            >
              <Volume2 className="h-5 w-5 animate-pulse" /> Tap for sound
            </motion.button>
          )}

          <div className="absolute right-6 bottom-8 flex items-center gap-3">
            {!noAudio && <button
              onClick={toggleSound}
              aria-label={muted ? "Unmute intro video" : "Mute intro video"}
              className="grid h-10 w-10 place-items-center rounded-full border border-gold/40 text-cream/80 transition-colors hover:bg-gold/15"
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>}
            <button
              onClick={dismiss}
              className="rounded-full border border-gold/40 px-5 py-2 text-xs tracking-[0.3em] text-cream/80 uppercase transition-colors hover:bg-gold/15"
            >
              Skip
            </button>
          </div>

        </motion.div>
      )}
    </AnimatePresence>
  );
}
