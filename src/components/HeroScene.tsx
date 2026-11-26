import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { JayProfile } from '../data/profile';
import { HangingIdStage } from './HangingIdStage';
import { FallbackIdCard } from './FallbackIdCard';

interface HeroSceneProps {
  profile: JayProfile;
  replaySignal: number;
  flipSignal: number;
  reducedMotion: boolean;
  onFlipChange: (isBack: boolean) => void;
}

export const HeroScene: React.FC<HeroSceneProps> = ({
  profile,
  replaySignal,
  flipSignal,
  reducedMotion,
  onFlipChange,
}) => {
  const [webglFailed, setWebglFailed] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const raw = -rect.top / scrollable;
      setScrollProgress(Math.max(0, Math.min(1, raw)));
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const inInspection = scrollProgress > 0.34;
  const revealInitial = reducedMotion ? false : { opacity: 0, y: 20 };

  return (
    <section
      id="top"
      ref={trackRef}
      className="relative w-full border-b border-[#f3efe6]/12 md:h-[200svh]"
    >
      <div id="inspection" className="pointer-events-none absolute top-[45%] h-1 w-1" />

      <div className="relative flex min-h-[100svh] w-full flex-col overflow-hidden pt-14 md:sticky md:top-0 md:h-[100svh]">
        {/* Architectural Grid Hairlines */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="mx-auto flex h-full max-w-[1600px] justify-between px-5 sm:px-10">
            <div className="h-full w-px bg-[#f3efe6]/[0.07]" />
            <div className="hidden h-full w-px bg-[#f3efe6]/[0.05] lg:block" />
            <div className="h-full w-px bg-[#f3efe6]/[0.07]" />
          </div>
          <div className="absolute inset-x-0 top-1/2 h-px bg-[#f3efe6]/[0.05]" />
        </div>

        {/* Monumental Edge-to-Edge Backdrop Type */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden select-none items-center justify-center overflow-hidden md:flex"
        >
          <div
            className="w-full max-w-[1600px] px-10 transition-opacity duration-500"
            style={{ opacity: Math.max(0.06, 1 - scrollProgress * 1.7) }}
          >
            <p className="font-editorial text-[16vw] leading-[0.82] font-extrabold tracking-[-0.04em] text-[#f3efe6]/[0.045] uppercase">
              {profile.lastName}
            </p>
          </div>
        </div>

        {/* Interactive 3D Lanyard & Physical ID Card */}
        <div className="relative z-20 h-[58svh] min-h-[400px] w-full md:absolute md:inset-0 md:h-full">
          {webglFailed ? (
            <FallbackIdCard
              profile={profile}
              replaySignal={replaySignal}
              flipSignal={flipSignal}
              reducedMotion={reducedMotion}
              onFlipChange={onFlipChange}
            />
          ) : (
            <HangingIdStage
              profile={profile}
              replaySignal={replaySignal}
              flipSignal={flipSignal}
              scrollProgress={scrollProgress}
              reducedMotion={reducedMotion}
              onFlipChange={onFlipChange}
              onWebGLError={() => setWebglFailed(true)}
            />
          )}
        </div>

        {/* Minimal Bold Foreground Typography */}
        <div className="pointer-events-none relative z-30 mx-auto flex w-full max-w-[1600px] flex-1 flex-col justify-between px-5 pb-8 sm:px-10 md:py-12">
          <div className="relative max-w-lg pt-2 md:pt-8">
            <motion.div
              initial={revealInitial}
              animate={{
                opacity: inInspection ? 0 : 1,
                y: inInspection ? -16 : 0,
              }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className={inInspection ? 'pointer-events-none' : ''}
            >
              <div className="flex items-center gap-3">
                <span className="h-0.5 w-8 bg-[#c87842]" />
                <p className="font-mono-tech text-[11px] font-semibold tracking-[0.22em] text-[#c87842] uppercase">
                  01 — Credential
                </p>
              </div>

              <h1 className="font-editorial mt-4 leading-[0.88] font-extrabold tracking-tight text-[#f3efe6] uppercase">
                <span className="block text-5xl sm:text-7xl lg:text-[5.5rem]">
                  {profile.firstName}
                </span>
                <span className="block text-5xl text-[#f3efe6]/90 sm:text-7xl lg:text-[5.5rem]">
                  {profile.lastName}
                </span>
              </h1>

              <p className="mt-4 text-sm font-bold tracking-[0.14em] text-[#c87842] uppercase sm:text-base">
                {profile.headline}
              </p>
              <p className="mt-1.5 text-xs font-semibold tracking-[0.1em] text-[#f3efe6]/80 uppercase sm:text-sm">
                {profile.descriptor}
              </p>
            </motion.div>

            <motion.div
              initial={false}
              animate={{
                opacity: inInspection ? 1 : 0,
                y: inInspection ? 0 : 18,
              }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="hidden md:absolute md:inset-x-0 md:top-8 md:block"
            >
              <div className="flex items-center gap-3">
                <span className="h-0.5 w-8 bg-[#c87842]" />
                <p className="font-mono-tech text-[11px] font-semibold tracking-[0.22em] text-[#c87842] uppercase">
                  02 — Scroll Flip &amp; Anatomy
                </p>
              </div>

              <h2 className="font-editorial mt-4 text-4xl font-extrabold leading-[0.95] text-[#f3efe6] uppercase lg:text-5xl">
                Layered <span className="text-[#c87842]">Anatomy</span>
              </h2>

              <dl className="mt-7 space-y-4 border-t border-[#f3efe6]/18 pt-5">
                <div className="flex items-baseline justify-between border-b border-[#f3efe6]/12 pb-3">
                  <dt className="font-mono-tech text-xs font-semibold text-[#c87842]">01 // STRAP</dt>
                  <dd className="text-xs font-bold tracking-[0.12em] text-[#f3efe6] uppercase">
                    Woven Copper #C87842
                  </dd>
                </div>

                <div className="flex items-baseline justify-between border-b border-[#f3efe6]/12 pb-3">
                  <dt className="font-mono-tech text-xs font-semibold text-[#c87842]">02 // CLASP</dt>
                  <dd className="text-xs font-bold tracking-[0.12em] text-[#f3efe6] uppercase">
                    Titanium Swivel Hook
                  </dd>
                </div>

                <div className="flex items-baseline justify-between">
                  <dt className="font-mono-tech text-xs font-semibold text-[#c87842]">03 // STOCK</dt>
                  <dd className="text-xs font-bold tracking-[0.12em] text-[#f3efe6] uppercase">
                    Teal Core · Forest · Ivory
                  </dd>
                </div>
              </dl>
            </motion.div>
          </div>

          <div className="mt-6 flex flex-col gap-4 border-t border-[#f3efe6]/15 pt-5 md:mt-0 md:flex-row md:items-end md:justify-between">
            <div className="pointer-events-auto flex flex-wrap items-center gap-6">
              <motion.a
                whileHover={reducedMotion ? undefined : { x: 4 }}
                whileTap={reducedMotion ? undefined : { scale: 0.97 }}
                href="#achievements"
                className="group inline-flex items-center gap-2 text-xs font-extrabold tracking-[0.18em] text-[#f3efe6] uppercase transition-colors hover:text-[#c87842]"
              >
                <span>Achievements</span>
                <ArrowDownRight className="h-4 w-4 text-[#c87842]" />
              </motion.a>

              <motion.a
                whileHover={reducedMotion ? undefined : { x: 4 }}
                whileTap={reducedMotion ? undefined : { scale: 0.97 }}
                href="#work"
                className="inline-flex items-center gap-2 text-xs font-extrabold tracking-[0.18em] text-[#f3efe6]/85 uppercase transition-colors hover:text-[#c87842]"
              >
                <span>Work</span>
                <ArrowDownRight className="h-4 w-4 text-[#c87842]" />
              </motion.a>

              <motion.a
                whileHover={reducedMotion ? undefined : { y: -2 }}
                href={profile.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold tracking-[0.16em] text-[#f3efe6]/75 uppercase transition-colors hover:text-[#c87842]"
              >
                <span>LinkedIn</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#c87842]" />
              </motion.a>
            </div>

            <div className="pointer-events-auto flex flex-wrap items-center gap-5 text-[11px] font-bold tracking-[0.16em] text-[#f3efe6]/65 uppercase">
              <span>Drag to Spin · Scroll to Flip</span>
              <span className="font-mono-tech hidden text-[#c87842] md:inline">
                {String(Math.round(scrollProgress * 100)).padStart(3, '0')}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
