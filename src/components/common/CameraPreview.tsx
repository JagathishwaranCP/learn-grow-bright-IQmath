import { useEffect, useRef, useState } from "react";

export function CameraPreview({
  active = true,
  compact = false,
  onReady,
}: {
  active?: boolean;
  compact?: boolean;
  onReady?: (ready: boolean) => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const onReadyRef = useRef(onReady);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    onReadyRef.current = onReady;
  }, [onReady]);

  useEffect(() => {
    if (!active) {
      setReady(false);
      return;
    }

    let stream: MediaStream | null = null;
    let cancelled = false;
    const video = videoRef.current;
    setReady(false);
    setError(null);

    const media = navigator.mediaDevices;
    if (!media?.getUserMedia) {
      setError("Camera is not available in this browser.");
      onReadyRef.current?.(false);
      return;
    }

    void media
      .getUserMedia({ video: true, audio: false })
      .then((next) => {
        if (cancelled) {
          next.getTracks().forEach((track) => track.stop());
          return;
        }
        stream = next;
        if (video) {
          video.srcObject = next;
          void video.play().catch(() => undefined);
        }
        setReady(true);
        setError(null);
        onReadyRef.current?.(true);
      })
      .catch(() => {
        if (cancelled) return;
        setReady(false);
        setError("Allow camera access to keep this session on camera.");
        onReadyRef.current?.(false);
      });

    return () => {
      cancelled = true;
      stream?.getTracks().forEach((track) => track.stop());
      if (video) video.srcObject = null;
    };
  }, [active, retry]);

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-navy">
      <video
        ref={videoRef}
        className={`w-full bg-navy object-cover ${compact ? "aspect-video" : "aspect-video max-h-56"}`}
        autoPlay
        muted
        playsInline
        aria-label="Camera preview"
      />
      <div className={`bg-card ${compact ? "px-2 py-1" : "px-3 py-2"}`}>
        <p className={`font-semibold text-navy ${compact ? "text-[11px]" : "text-sm"}`}>
          {ready ? "Camera on" : "Camera"}
        </p>
        {error ? (
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <p className={`text-muted-foreground ${compact ? "text-[11px]" : "text-xs"}`}>{error}</p>
            <button
              type="button"
              className={`font-semibold text-primary ${compact ? "text-[11px]" : "text-xs"}`}
              onClick={() => setRetry((value) => value + 1)}
            >
              Try again
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
