import { useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { DEFAULT_PROFILE } from './data/profile';
import { TopBar } from './components/TopBar';
import { HeroScene } from './components/HeroScene';
import { AchievementsIndex } from './components/AchievementsIndex';
import { WorkShowcase } from './components/WorkShowcase';
import { KineticBand } from './components/KineticBand';
import { ColophonFooter } from './components/ColophonFooter';
import { StudioCursor } from './components/StudioCursor';
import { studioSound } from './lib/studioSound';

export function App() {
  const [replaySignal, setReplaySignal] = useState(0);
  const [flipSignal, setFlipSignal] = useState(0);
  const [isBackVisible, setIsBackVisible] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Global tactile click & scroll-dial SFX + unlock music on first user gesture
  useEffect(() => {
    let lastScrollY = window.scrollY;
    let lastTickAt = 0;

    const unlockAudio = () => {
      studioSound.startOnFirstGesture();
      setSoundEnabled(studioSound.isEnabled());
    };

    const onGlobalClick = (e: MouseEvent) => {
      unlockAudio();
      const target = e.target as HTMLElement | null;
      if (target?.closest('a, button, [role="tab"], canvas')) {
        studioSound.playClick();
      }
    };

    const onScrollAudio = () => {
      const y = window.scrollY;
      const delta = Math.abs(y - lastScrollY);
      const now = performance.now();
      if (delta >= 68 && now - lastTickAt > 55) {
        lastScrollY = y;
        lastTickAt = now;
        studioSound.playScrollNotch(Math.min(1, delta / 180));
      }
    };

    window.addEventListener('pointerdown', unlockAudio, { once: true });
    window.addEventListener('keydown', unlockAudio, { once: true });
    window.addEventListener('click', onGlobalClick);
    window.addEventListener('scroll', onScrollAudio, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
      window.removeEventListener('click', onGlobalClick);
      window.removeEventListener('scroll', onScrollAudio);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'f' || e.key === 'F') {
        studioSound.playClaspFlip();
        setFlipSignal((n) => n + 1);
      } else if (e.key === 'r' || e.key === 'R') {
        window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
        setReplaySignal((n) => n + 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [reducedMotion]);

  const handleReplay = () => {
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    setReplaySignal((n) => n + 1);
  };

  const handleFlip = () => {
    studioSound.playClaspFlip();
    setFlipSignal((n) => n + 1);
  };

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    studioSound.setEnabled(next);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="studio-grain relative min-h-screen w-full text-[#f3efe6]">
        <StudioCursor reducedMotion={reducedMotion} />

        <TopBar
          profile={DEFAULT_PROFILE}
          isBackVisible={isBackVisible}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
          onReplay={handleReplay}
          onFlip={handleFlip}
        />

        <main>
          <HeroScene
            profile={DEFAULT_PROFILE}
            replaySignal={replaySignal}
            flipSignal={flipSignal}
            reducedMotion={reducedMotion}
            onFlipChange={setIsBackVisible}
          />

          <AchievementsIndex
            profile={DEFAULT_PROFILE}
            reducedMotion={reducedMotion}
          />

          <WorkShowcase
            profile={DEFAULT_PROFILE}
            reducedMotion={reducedMotion}
          />

          <KineticBand profile={DEFAULT_PROFILE} />
        </main>

        <ColophonFooter
          profile={DEFAULT_PROFILE}
          reducedMotion={reducedMotion}
          onReplay={handleReplay}
        />
      </div>
    </MotionConfig>
  );
}

export default App;
