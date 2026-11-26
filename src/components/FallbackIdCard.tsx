import React, { useEffect, useRef, useState } from 'react';
import { JayProfile } from '../data/profile';
import {
  createInitialPendulumState,
  injectImpulse,
  stepPendulumPhysics,
} from '../lib/pendulumPhysics';

interface FallbackIdCardProps {
  profile: JayProfile;
  replaySignal: number;
  flipSignal: number;
  reducedMotion: boolean;
  onFlipChange?: (isBack: boolean) => void;
}

export const FallbackIdCard: React.FC<FallbackIdCardProps> = ({
  profile,
  replaySignal,
  flipSignal,
  reducedMotion,
  onFlipChange,
}) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const strapRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0, hovering: false });
  const stateRef = useRef(createInitialPendulumState(reducedMotion));
  const [isFlipped, setIsFlipped] = useState(false);

  useEffect(() => {
    if (replaySignal > 0) {
      stateRef.current = createInitialPendulumState(reducedMotion);
    }
  }, [replaySignal, reducedMotion]);

  useEffect(() => {
    if (flipSignal > 0) {
      const s = stateRef.current;
      s.targetFlip = s.targetFlip === 0 ? Math.PI : 0;
      setIsFlipped(s.targetFlip > 0);
      injectImpulse(s, 0.06);
    }
  }, [flipSignal]);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      const s = stateRef.current;

      stepPendulumPhysics(s, {
        dt,
        pointerX: pointerRef.current.x,
        pointerY: pointerRef.current.y,
        isHovering: pointerRef.current.hovering,
        isDragging: false,
        reducedMotion,
      });

      if (strapRef.current) {
        const dropPx = -s.dropOffset * 95;
        const strapDeg = (s.strapAngle * 180) / Math.PI;
        strapRef.current.style.transform = `translate3d(0, ${dropPx}px, 0) rotate(${strapDeg}deg)`;
      }

      if (cardRef.current) {
        const swingDeg = (s.cardSwingAngle * 180) / Math.PI;
        const tiltXDeg = (s.tiltX * 180) / Math.PI;
        const tiltYDeg = ((s.tiltY + s.flipAngle) * 180) / Math.PI;
        cardRef.current.style.transform = `rotateZ(${swingDeg}deg) rotateX(${tiltXDeg}deg) rotateY(${tiltYDeg}deg)`;
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reducedMotion]);

  const toggleFlip = () => {
    const s = stateRef.current;
    s.targetFlip = s.targetFlip === 0 ? Math.PI : 0;
    const nextBack = s.targetFlip > 0;
    setIsFlipped(nextBack);
    injectImpulse(s, nextBack ? 0.06 : -0.06);
    onFlipChange?.(nextBack);
  };

  return (
    <div
      ref={stageRef}
      onPointerMove={(e) => {
        const rect = stageRef.current?.getBoundingClientRect();
        if (!rect) return;
        pointerRef.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerRef.current.y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        pointerRef.current.hovering = true;
      }}
      onPointerLeave={() => {
        pointerRef.current.hovering = false;
      }}
      className="perspective-stage relative flex h-full w-full items-start justify-center pt-0"
    >
      <div
        ref={strapRef}
        className="relative flex origin-top flex-col items-center will-change-transform"
      >
        <div
          className="h-28 w-7 shadow-lg sm:h-36 sm:w-8"
          style={{
            background:
              'repeating-linear-gradient(180deg, #c87842 0px, #c87842 3px, #b46532 3px, #b46532 6px)',
            borderLeft: '2px solid rgba(110, 56, 20, 0.5)',
            borderRight: '2px solid rgba(110, 56, 20, 0.5)',
          }}
        />
        <div className="h-3 w-9 bg-zinc-700 shadow" />
        <div className="h-4 w-4 rounded-full border-2 border-zinc-400" />
        <div className="-mt-1 h-4 w-2 bg-zinc-500" />

        <button
          type="button"
          onClick={toggleFlip}
          aria-pressed={isFlipped}
          aria-label="Flip Jay Shinde identity card"
          className="-mt-1 cursor-pointer text-left focus:outline-none"
        >
          <div
            ref={cardRef}
            style={{ transformStyle: 'preserve-3d' }}
            className="relative h-[390px] w-[260px] rounded-2xl shadow-[0_28px_60px_rgba(0,0,0,0.6)] will-change-transform sm:h-[438px] sm:w-[292px]"
          >
            <div
              style={{ backfaceVisibility: 'hidden' }}
              className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-2xl border border-[#1e3a2e]/25 bg-[#f3efe6] p-5 text-[#1e3a2e]"
            >
              <div className="absolute inset-y-0 left-0 w-2.5 bg-[#c87842]" />
              <div className="pl-2">
                <div className="flex items-center justify-between border-b border-[#0f3d3e]/20 pb-2 text-[10px] font-bold tracking-[0.18em] text-[#0f3d3e]">
                  <span>CREDENTIAL</span>
                  <span className="font-mono-tech text-[#c87842]">{profile.editionCode}</span>
                </div>

                <div className="mt-4 flex gap-3">
                  <div className="relative h-36 w-28 shrink-0 overflow-hidden rounded-lg border-2 border-[#0f3d3e] bg-[#0f3d3e]">
                    {profile.photoUrl ? (
                      <img
                        src={profile.photoUrl}
                        alt={profile.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center p-2 text-center">
                        <span className="font-editorial text-3xl font-extrabold text-[#f3efe6]">JS</span>
                        <span className="mt-2 text-[9px] font-bold tracking-[0.16em] text-[#c87842]">
                          ADD PHOTO
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col items-center justify-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#0f3d3e]">
                      <span className="font-editorial text-lg font-extrabold text-[#0f3d3e]">
                        JS
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4">
                  <p className="font-editorial text-3xl font-extrabold leading-none text-[#1e3a2e]">
                    {profile.firstName}
                  </p>
                  <p className="font-editorial text-3xl font-extrabold leading-none text-[#0f3d3e]">
                    {profile.lastName}
                  </p>
                  <p className="mt-2 text-xs font-bold tracking-[0.14em] text-[#c87842] uppercase">
                    {profile.headline}
                  </p>
                </div>
              </div>

              <div className="ml-2 rounded-lg bg-[#0f3d3e] px-3 py-2 text-[#f3efe6]">
                <p className="font-mono-tech text-[9px] font-semibold tracking-[0.18em] text-[#c87842]">
                  LINKEDIN
                </p>
                <p className="text-xs font-bold">{profile.linkedinHandle}</p>
              </div>
            </div>

            <div
              style={{
                backfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)',
              }}
              className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-2xl border border-[#f3efe6]/20 bg-gradient-to-br from-[#1e3a2e] to-[#0f3d3e] p-6 text-[#f3efe6]"
            >
              <div className="absolute inset-y-0 right-0 w-2.5 bg-[#c87842]" />
              <div>
                <p className="font-mono-tech text-[10px] font-semibold tracking-[0.2em] text-[#c87842]">
                  COLOPHON
                </p>
                <p className="font-editorial mt-3 text-3xl font-extrabold text-[#f3efe6]">
                  {profile.firstName} {profile.lastName}
                </p>
                <p className="mt-4 text-sm font-semibold leading-relaxed text-[#f3efe6]/85">
                  {profile.statement}
                </p>
              </div>
              <div className="border-t border-[#f3efe6]/15 pt-3 text-xs font-bold text-[#f3efe6]/80">
                <p className="truncate">{profile.linkedinHandle}</p>
              </div>
            </div>
          </div>
        </button>
      </div>
    </div>
  );
};
