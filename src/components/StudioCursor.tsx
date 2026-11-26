import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

type CursorMode = 'default' | 'interactive' | 'stage';

interface StudioCursorProps {
  reducedMotion: boolean;
}

/**
 * Glowing 4-point Gemini-style star cursor inspired by torquestudio.es:
 * - Precision spring-followed 4-point star emblem with luminous copper/ivory glow.
 * - Rotates and intensifies glow over interactive controls and 3D stage.
 * - Compresses crisply on click.
 */
export const StudioCursor: React.FC<StudioCursorProps> = ({ reducedMotion }) => {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [mode, setMode] = useState<CursorMode>('default');

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);

  const smoothX = useSpring(rawX, { stiffness: 520, damping: 34, mass: 0.35 });
  const smoothY = useSpring(rawY, { stiffness: 520, damping: 34, mass: 0.35 });

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (!finePointer) return;

    setEnabled(true);
    document.documentElement.classList.add('has-studio-cursor');

    const handleMove = (e: PointerEvent) => {
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      setVisible(true);

      const target = e.target as HTMLElement | null;
      if (!target) {
        setMode('default');
        return;
      }

      if (target.closest('a, button, [role="tab"]')) {
        setMode('interactive');
      } else if (target.closest('canvas')) {
        setMode('stage');
      } else {
        setMode('default');
      }
    };

    const handleDown = () => setPressed(true);
    const handleUp = () => setPressed(false);
    const handleLeave = () => setVisible(false);

    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerdown', handleDown);
    window.addEventListener('pointerup', handleUp);
    document.addEventListener('mouseleave', handleLeave);

    return () => {
      document.documentElement.classList.remove('has-studio-cursor');
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerdown', handleDown);
      window.removeEventListener('pointerup', handleUp);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [rawX, rawY, reducedMotion]);

  if (!enabled || !visible) return null;

  const size = mode === 'stage' ? 38 : mode === 'interactive' ? 34 : 26;
  const scale = pressed ? 0.72 : 1;
  const rotate = mode === 'interactive' ? 45 : mode === 'stage' ? 90 : 0;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[100] overflow-hidden"
    >
      {/* Ambient soft glow halo behind the 4-point star */}
      <motion.div
        style={{
          x: smoothX,
          y: smoothY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          scale: pressed ? 1.4 : mode === 'default' ? 1 : 1.35,
          opacity: mode === 'default' ? 0.45 : 0.78,
        }}
        transition={{ type: 'spring', stiffness: 320, damping: 26 }}
        className="fixed left-0 top-0 h-12 w-12 rounded-full bg-[#c87842]/35 blur-md"
      />

      {/* Glowing 4-point Gemini-style Sparkle Emblem */}
      <motion.div
        style={{
          x: smoothX,
          y: smoothY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          width: size,
          height: size,
          scale,
          rotate,
        }}
        transition={{ type: 'spring', stiffness: 420, damping: 26 }}
        className="fixed left-0 top-0 flex items-center justify-center"
      >
        <svg
          viewBox="0 0 40 40"
          fill="none"
          className="h-full w-full drop-shadow-[0_0_10px_rgba(200,120,66,0.9)]"
        >
          <defs>
            <linearGradient id="gemini-cursor-grad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#f3efe6" />
              <stop offset="55%" stopColor="#df9866" />
              <stop offset="100%" stopColor="#c87842" />
            </linearGradient>
          </defs>
          <path
            d="M20 2C20.8 12.6 27.4 19.2 38 20C27.4 20.8 20.8 27.4 20 38C19.2 27.4 12.6 20.8 2 20C12.6 19.2 19.2 12.6 20 2Z"
            fill="url(#gemini-cursor-grad)"
          />
        </svg>
      </motion.div>
    </div>
  );
};
