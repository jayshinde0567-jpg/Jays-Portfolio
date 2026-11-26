import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { JayProfile } from '../data/profile';

interface TopBarProps {
  profile: JayProfile;
  isBackVisible: boolean;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onReplay: () => void;
  onFlip: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  profile,
  isBackVisible,
  soundEnabled,
  onToggleSound,
  onReplay,
  onFlip,
}) => {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 border-b border-[#f3efe6]/12 bg-[#060e0c]/75 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1600px] items-center justify-between px-5 sm:px-10">
        {/* Brand */}
        <a
          href="#top"
          className="pointer-events-auto flex items-center gap-3 text-[#f3efe6] transition-opacity hover:opacity-80"
        >
          <span className="font-mono-tech text-[11px] font-semibold tracking-[0.2em] text-[#c87842]">
            {profile.editionCode}
          </span>
          <span className="font-editorial text-base font-extrabold tracking-tight uppercase sm:text-lg">
            {profile.name}
          </span>
        </a>

        {/* Suspension Grommet Hardware aligned with right-top (+14% offset) lanyard mount */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[64%] top-0 hidden h-full -translate-x-1/2 md:flex md:items-start"
        >
          <div className="flex flex-col items-center">
            <div className="h-3.5 w-16 border border-t-0 border-[#f3efe6]/20 bg-[#0d1c17] shadow-[0_6px_16px_rgba(0,0,0,0.75)]" />
            <div className="-mt-1 h-1.5 w-10 bg-[#da8246]" />
          </div>
        </div>

        {/* Clean Studio Navigation */}
        <nav
          aria-label="Primary navigation"
          className="pointer-events-auto flex items-center gap-4 text-[11px] font-bold tracking-[0.14em] uppercase sm:gap-6"
        >
          <a
            href="#achievements"
            className="hidden text-[#f3efe6]/75 transition-colors hover:text-[#c87842] md:inline-block"
          >
            02 / Achievements
          </a>
          <a
            href="#work"
            className="hidden text-[#f3efe6]/75 transition-colors hover:text-[#c87842] md:inline-block"
          >
            03 / Work
          </a>

          <span className="hidden h-3 w-px bg-[#f3efe6]/20 md:inline-block" />

          <button
            type="button"
            onClick={onFlip}
            title="Flip credential card (F)"
            className="cursor-pointer border-b-2 border-transparent pb-0.5 text-[#f3efe6] transition-colors hover:border-[#c87842] hover:text-[#c87842]"
          >
            {isBackVisible ? 'Front [F]' : 'Flip [F]'}
          </button>

          <button
            type="button"
            onClick={onReplay}
            title="Replay entrance drop (R)"
            className="hidden cursor-pointer border-b-2 border-transparent pb-0.5 text-[#f3efe6] transition-colors hover:border-[#c87842] hover:text-[#c87842] sm:inline-block"
          >
            Replay [R]
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            title="Toggle ambient music & studio audio"
            aria-pressed={soundEnabled}
            className={`inline-flex cursor-pointer items-center gap-1.5 border px-2.5 py-1 text-[10px] font-extrabold tracking-[0.14em] transition-colors ${
              soundEnabled
                ? 'border-[#c87842] bg-[#c87842]/18 text-[#f3efe6]'
                : 'border-[#f3efe6]/20 text-[#f3efe6]/70 hover:border-[#c87842]'
            }`}
          >
            {soundEnabled ? (
              <Volume2 className="h-3 w-3 text-[#c87842]" />
            ) : (
              <VolumeX className="h-3 w-3 text-[#f3efe6]/55" />
            )}
            <span className="hidden sm:inline">{soundEnabled ? 'Music On' : 'Music'}</span>
          </button>
        </nav>
      </div>
    </header>
  );
};
