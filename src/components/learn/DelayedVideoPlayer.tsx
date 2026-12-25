import { Maximize, Minimize } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type Plyr from "plyr";

import { driveEmbedUrlFromUrl, youtubeIdFromUrl } from "@/lib/video-url";

const plyrOptions: Plyr.Options = {
  controls: ["play-large", "play", "progress", "current-time", "mute", "volume"],
  youtube: {
    noCookie: true,
    rel: 0,
    showinfo: 0,
    iv_load_policy: 3,
    modestbranding: 1,
    playsinline: 1,
  },
  autopause: true,
  resetOnEnd: false,
  fullscreen: { enabled: false },
};

export function DelayedVideoPlayer({ lessonId, url }: { lessonId: string; url: string }) {
  const youtubeId = youtubeIdFromUrl(url);
  const driveUrl = youtubeId ? null : driveEmbedUrlFromUrl(url);
  const containerRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<Plyr | null>(null);
  const [ready, setReady] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    setReady(false);
    let cancelled = false;
    let second = 0;
    const first = window.requestAnimationFrame(() => {
      second = window.requestAnimationFrame(() => {
        if (!cancelled) setReady(true);
      });
    });
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(first);
      window.cancelAnimationFrame(second);
    };
  }, [lessonId, url]);

  useEffect(() => {
    const onChange = () => setFullscreen(document.fullscreenElement === containerRef.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  useEffect(() => {
    if (!ready || !youtubeId) return;
    const host = hostRef.current;
    if (!host) return;
    let cancelled = false;
    let player: Plyr | null = null;
    void import("plyr")
      .then((mod) => {
        if (cancelled || !hostRef.current) return;
        const node = document.createElement("div");
        node.setAttribute("data-plyr-provider", "youtube");
        node.setAttribute("data-plyr-embed-id", youtubeId);
        hostRef.current.appendChild(node);
        player = new mod.default(node, plyrOptions);
        playerRef.current = player;
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
      playerRef.current = null;
      try {
        player?.destroy();
      } catch {
        // YouTube can finish loading after the lesson player has already unmounted.
      }
      host.replaceChildren();
    };
  }, [ready, youtubeId]);

  function toggleFullScreen() {
    const node = containerRef.current;
    if (!node) return;
    if (document.fullscreenElement === node) {
      void document.exitFullscreen().catch(() => undefined);
      return;
    }
    void node.requestFullscreen().catch(() => undefined);
  }

  if (!youtubeId && !driveUrl) {
    return (
      <div className="flex aspect-video items-center justify-center rounded-xl bg-navy text-sm text-navy-foreground">
        Invalid Video URL
      </div>
    );
  }

  return (
    <div className="flex w-full items-center justify-center bg-navy p-2">
      <div
        ref={containerRef}
        className={`course-video group relative flex w-full items-center justify-center overflow-hidden bg-navy shadow-lift ${
          fullscreen ? "h-dvh max-w-none rounded-none" : "max-w-[1000px] rounded-xl"
        }`}
      >
        {!ready ? (
          <div className="flex aspect-video w-full items-center justify-center text-sm text-navy-foreground">
            Starting video…
          </div>
        ) : driveUrl ? (
          <iframe
            title="Recorded lesson"
            src={driveUrl}
            className={`w-full border-0 ${fullscreen ? "h-dvh" : "aspect-video min-h-48"}`}
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
            loading="eager"
            sandbox="allow-scripts allow-presentation"
          />
        ) : (
          <div ref={hostRef} className={`w-full ${fullscreen ? "h-full" : "aspect-video"}`} />
        )}
        {ready ? (
          <div
            role="button"
            tabIndex={0}
            aria-label="Play or pause lesson"
            className="course-video-shield absolute inset-x-0 top-0 z-50 h-[85%] cursor-pointer bg-transparent"
            onClick={() => {
              if (youtubeId) playerRef.current?.togglePlay();
            }}
            onKeyDown={(event) => {
              if (event.key !== "Enter" && event.key !== " ") return;
              event.preventDefault();
              if (youtubeId) playerRef.current?.togglePlay();
            }}
            onDoubleClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
            }}
            onContextMenu={(event) => {
              event.preventDefault();
            }}
          />
        ) : null}
        <button
          type="button"
          aria-label={fullscreen ? "Exit fullscreen" : "Enter fullscreen"}
          className="absolute right-6 bottom-16 z-[60] rounded-lg bg-navy/80 p-2 text-navy-foreground opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
          onClick={toggleFullScreen}
        >
          {fullscreen ? <Minimize className="size-5" /> : <Maximize className="size-5" />}
        </button>
      </div>
    </div>
  );
}
