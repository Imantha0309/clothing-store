import { useEffect, useRef } from 'react';

type Props = {
  eyebrow: string;
  title: string;
  description: string;
  videoSrc: string;
  posterSrc: string;
  /** Element id the "Shop now" button scrolls to (e.g. the filters). */
  targetId?: string;
};

export function CollectionHero({
  eyebrow,
  title,
  description,
  videoSrc,
  posterSrc,
  targetId = 'filters',
}: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    video.playsInline = true;
    video.loop = true;
    video.autoplay = true;
    video.preload = 'metadata';
  }, []);

  function shopNow() {
    const target = document.getElementById(targetId);
    if (!target) return;
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <section
      aria-label={`${title} collection`}
      className="relative isolate h-[60vh] min-h-[22rem] w-full overflow-hidden bg-obsidian sm:h-[70vh]"
    >
      <video
        ref={videoRef}
        className="absolute inset-0 h-full w-full object-cover object-right sm:object-center"
        src={videoSrc}
        poster={posterSrc}
        muted
        loop
        playsInline
        aria-hidden="true"
      />

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/55 to-black/15 sm:bg-gradient-to-r sm:from-black/85 sm:via-black/55 sm:to-black/15"
      />

      <div className="relative z-10 mx-auto flex h-full w-full max-w-6xl flex-col justify-end px-4 pb-10 sm:justify-center sm:px-6 sm:pb-0">
        <div className="max-w-md space-y-3">
          <p className="label-caps text-ivory/85">{eyebrow}</p>
          <h1 className="font-display text-5xl font-semibold leading-none text-ivory sm:text-6xl">{title}</h1>
          <p className="max-w-sm font-ui text-sm leading-relaxed text-ivory/90">{description}</p>
          <button
            type="button"
            onClick={shopNow}
            className="mt-2 inline-flex min-h-11 items-center justify-center rounded-full bg-ivory px-6 py-3 font-ui text-xs font-semibold uppercase tracking-[0.2em] text-obsidian transition-colors duration-300 hover:bg-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold motion-reduce:transition-none"
          >
            Shop now
          </button>
        </div>
      </div>
    </section>
  );
}
