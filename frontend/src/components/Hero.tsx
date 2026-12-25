import { lazy, Suspense, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { windStore } from './hero/windStore';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

gsap.registerPlugin(ScrollTrigger);

const HeroCanvas = lazy(async () => {
  const module = await import('./hero/HeroCanvas');
  return { default: module.HeroCanvas };
});


const PARTICLE_COUNT = 1000;
const PARTICLE_COLOR = '#d9b45b';

export function Hero() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (typeof IntersectionObserver === 'undefined') {
      return;
    }
    const observer = new IntersectionObserver(
      () => {
        // observer callback - no-op
      },
      { threshold: 0.05 },
    );
    observer.observe(section);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const section = sectionRef.current;
    if (!section) return;

    const onPointerMove = (event: PointerEvent) => {
      const rect = section.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.1;
      windStore.nudge(x * 0.35, Math.abs(x) * 0.25 - y * 0.1);
    };

    const onPointerLeave = () => {
      windStore.nudge(0, 0);
    };

    section.addEventListener('pointermove', onPointerMove);
    section.addEventListener('pointerleave', onPointerLeave);

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          const progress = self.progress;
          windStore.set({ gust: Math.max(windStore.getState().gust, progress * 1.4) });
          windStore.nudge(progress * 0.18, progress * 0.45);
        },
        onLeave: () => {
          windStore.triggerGust(0.8);
          windStore.nudge(0, 0);
        },
        onEnterBack: () => {
          windStore.nudge(0, 0);
        },
      });
    }, section);

    return () => {
      section.removeEventListener('pointermove', onPointerMove);
      section.removeEventListener('pointerleave', onPointerLeave);
      ctx.revert();
      windStore.nudge(0, 0);
    };
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      aria-label="Catseren hero"
      className="relative isolate flex min-h-[100svh] min-w-0 overflow-hidden bg-ivory"
    >
      {/* Layer 1: sky (static fallback, visible before/behind WebGL) */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, #F6EFE2 0%, #F2E2C8 28%, #E3C88F 58%, #C9A46A 82%, #B88957 100%)',
        }}
      />

      {/* Layer 2: dune shader (lazy) */}
      <Suspense fallback={null}>
        <HeroCanvas
          particleCount={PARTICLE_COUNT}
          particleColor={PARTICLE_COLOR}
          paused={false}
        />
      </Suspense>

      {/* Layer 1b: horizon haze (static fallback) */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[38%]"
        style={{
          background:
            'linear-gradient(180deg, rgba(246,239,226,0) 0%, rgba(201,164,106,0.28) 45%, rgba(122,62,29,0.18) 100%)',
        }}
      />

      {/* Layer 3: wordmark */}
      <div className="pointer-events-none absolute inset-x-0 top-[14%] z-10 flex justify-center px-4 sm:top-[12%]">
        <p className="font-display text-[17vw] font-semibold uppercase leading-[0.82] tracking-[0.08em] text-obsidian/92">
          Catseren
        </p>
      </div>

      {/* Layer 7: copy + CTA */}
      <div className="relative z-30 mx-auto flex w-full max-w-6xl flex-col justify-end px-4 pb-28 pt-28 sm:px-6 sm:pb-36">
        <div className="max-w-[18rem] space-y-4 sm:max-w-sm">
          <p className="label-caps text-obsidian/75">Drop 001 / First Light</p>
          <h1 className="font-display text-4xl font-semibold leading-[0.95] text-obsidian sm:text-5xl">
            Woven for the heat.
          </h1>
          <p className="max-w-xs font-ui text-sm leading-relaxed text-obsidian/80">
            A golden-hour collection in ivory, dune, and ember.
          </p>
          <Link
            to="/"
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-obsidian px-6 py-3 font-ui text-xs font-semibold uppercase tracking-[0.2em] text-ivory transition-colors duration-300 hover:bg-ember focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-deep-gold motion-reduce:transition-none"
          >
            Shop the drop
          </Link>
        </div>
      </div>

      {/* bottom fade to page */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-24 bg-gradient-to-t from-ivory to-transparent"
      />
    </section>
  );
}

