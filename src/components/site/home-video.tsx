import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

export function HomeVideo({ src, poster }: { src: string; poster: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (video.current && video.current.readyState >= 2) setReady(true);
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      if (preference.matches) {
        video.current?.pause();
        setPlaying(false);
      } else {
        video.current?.play().catch(() => setPlaying(false));
      }
    };
    sync();
    preference.addEventListener("change", sync);
    return () => preference.removeEventListener("change", sync);
  }, []);

  return (
    <>
      <video
        ref={video}
        src={src}
        poster={poster}
        muted
        loop
        playsInline
        preload="metadata"
        width={1280}
        height={720}
        className="absolute inset-0 size-full object-cover"
        aria-label="Illustrative British house video, not an advertised listing"
        onLoadedData={() => setReady(true)}
        onCanPlay={() => setReady(true)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => { setReady(false); setPlaying(false); }}
      />
      {ready && <button
        type="button"
        className="home-video-control"
        onClick={() => {
          if (playing) video.current?.pause();
          else video.current?.play().catch(() => setPlaying(false));
        }}
      >
        {playing ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
        {playing ? "Pause video" : "Play video"}
      </button>}
    </>
  );
}