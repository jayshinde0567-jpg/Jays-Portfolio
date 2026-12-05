import React, { useEffect } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, ShieldCheck, X } from 'lucide-react';
import { AchievementEntry, CATEGORY_LABELS } from '../data/profile';
import { CompanyLogo } from './CompanyLogo';
import { studioSound } from '../lib/studioSound';

interface CertificateModalProps {
  entry: AchievementEntry | null;
  totalCount: number;
  currentIndex: number;
  reducedMotion: boolean;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export const CertificateModal: React.FC<CertificateModalProps> = ({
  entry,
  totalCount,
  currentIndex,
  reducedMotion,
  onClose,
  onPrev,
  onNext,
}) => {
  const rotateX = useSpring(0, { stiffness: 220, damping: 24 });
  const rotateY = useSpring(0, { stiffness: 220, damping: 24 });
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(50);
  const glareBg = useMotionTemplate`radial-gradient(420px circle at ${glareX}% ${glareY}%, rgba(255, 250, 240, 0.22), rgba(200, 120, 66, 0.08) 45%, transparent 75%)`;

  useEffect(() => {
    if (!entry) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'ArrowRight') onNext();
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [entry, onClose, onPrev, onNext]);

  const handlePlaqueMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rotateY.set((px - 0.5) * 12);
    rotateX.set(-(py - 0.5) * 10);
    glareX.set(px * 100);
    glareY.set(py * 100);
  };

  const handlePlaqueLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
    glareX.set(50);
    glareY.set(50);
  };

  return (
    <AnimatePresence>
      {entry && (
        <motion.div
          key="cert-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#040b09]/90 p-4 backdrop-blur-2xl sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={entry.title}
        >
          {/* Architectural top-corner close & counter HUD */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl border border-[#f3efe6]/15 bg-[#071511]/95 shadow-[0_40px_120px_rgba(0,0,0,0.85)]"
          >
            {/* Precision Top Bar */}
            <div className="flex items-center justify-between border-b border-[#f3efe6]/12 px-5 py-3.5 sm:px-8">
              <div className="flex items-center gap-3">
                <span className="h-2 w-2 bg-[#c87842]" />
                <span className="font-mono-tech text-[11px] font-semibold tracking-[0.2em] text-[#f3efe6]/80 uppercase">
                  Credential Folio // {String(currentIndex + 1).padStart(2, '0')} of{' '}
                  {String(totalCount).padStart(2, '0')}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {totalCount > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        studioSound.playTick(560, 0.02);
                        onPrev();
                      }}
                      aria-label="Previous certificate"
                      className="flex h-8 w-8 cursor-pointer items-center justify-center border border-[#f3efe6]/15 text-[#f3efe6]/75 transition-colors hover:border-[#c87842] hover:text-[#f3efe6]"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        studioSound.playTick(620, 0.02);
                        onNext();
                      }}
                      aria-label="Next certificate"
                      className="flex h-8 w-8 cursor-pointer items-center justify-center border border-[#f3efe6]/15 text-[#f3efe6]/75 transition-colors hover:border-[#c87842] hover:text-[#f3efe6]"
                    >
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close credential folio"
                  className="ml-2 inline-flex h-8 cursor-pointer items-center gap-1.5 border border-[#f3efe6]/20 px-3 font-mono-tech text-[10px] font-semibold tracking-[0.16em] text-[#f3efe6]/80 uppercase transition-colors hover:border-[#c87842] hover:bg-[#c87842] hover:text-[#060e0c]"
                >
                  <span>Close</span>
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Split-Screen Exhibition Stage */}
            <AnimatePresence mode="wait">
              <motion.div
                key={entry.id}
                initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -10 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="grid grid-cols-1 lg:grid-cols-12"
              >
                {/* Left: 3D-Tilt Archival Certificate Plaque */}
                <div
                  onMouseMove={handlePlaqueMove}
                  onMouseLeave={handlePlaqueLeave}
                  style={{ perspective: 1200 }}
                  className="relative flex items-center justify-center border-b border-[#f3efe6]/12 bg-gradient-to-br from-[#0b1f1a] via-[#071511] to-[#050c0a] p-6 sm:p-10 lg:col-span-7 lg:border-b-0 lg:border-r"
                >
                  {/* Subtle backdrop grid */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-20"
                    style={{
                      backgroundImage:
                        'linear-gradient(to right, rgba(243,239,230,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(243,239,230,0.06) 1px, transparent 1px)',
                      backgroundSize: '36px 36px',
                    }}
                  />

                  <motion.div
                    style={{
                      rotateX: reducedMotion ? 0 : rotateX,
                      rotateY: reducedMotion ? 0 : rotateY,
                      transformStyle: 'preserve-3d',
                    }}
                    className="relative w-full max-w-[540px]"
                  >
                    {entry.certificateImage ? (
                      <div className="relative overflow-hidden border border-[#f3efe6]/20 bg-[#050c0a] p-3 shadow-[0_30px_80px_rgba(0,0,0,0.75)]">
                        <img
                          src={entry.certificateImage}
                          alt={`${entry.title} certificate`}
                          className="max-h-[48vh] w-full object-contain"
                        />
                      </div>
                    ) : (
                      /* Bespoke Printed Archival Certificate Specimen */
                      <div className="relative overflow-hidden border border-[#c87842]/45 bg-[#f3efe6] p-2.5 text-[#0f3d3e] shadow-[0_32px_90px_rgba(0,0,0,0.7)]">
                        {/* Dynamic cursor light reflection */}
                        {!reducedMotion && (
                          <motion.div
                            aria-hidden="true"
                            style={{ background: glareBg }}
                            className="pointer-events-none absolute inset-0 z-20"
                          />
                        )}

                        {/* Inner double hairline engraving border */}
                        <div className="relative border border-[#0f3d3e]/30 p-6 sm:p-8">
                          <div className="pointer-events-none absolute inset-1.5 border border-[#c87842]/35" />

                          {/* Corner registration ticks */}
                          <span className="absolute left-0 top-0 h-3 w-3 border-l-2 border-t-2 border-[#c87842]" />
                          <span className="absolute right-0 top-0 h-3 w-3 border-r-2 border-t-2 border-[#c87842]" />
                          <span className="absolute bottom-0 left-0 h-3 w-3 border-b-2 border-l-2 border-[#c87842]" />
                          <span className="absolute bottom-0 right-0 h-3 w-3 border-b-2 border-r-2 border-[#c87842]" />

                          {/* Plaque Header */}
                          <div className="relative z-10 flex items-center justify-between gap-4 border-b border-[#0f3d3e]/15 pb-5">
                            <div className="flex items-center gap-3.5">
                              <CompanyLogo
                                logo={entry.logo}
                                className="h-12 w-12 rounded-lg shadow-sm"
                              />
                              <div>
                                <p className="font-mono-tech text-[9px] font-bold tracking-[0.22em] text-[#c87842] uppercase">
                                  {CATEGORY_LABELS[entry.category]}
                                </p>
                                <p className="text-sm font-bold tracking-tight text-[#0f3d3e]">
                                  {entry.issuer}
                                </p>
                              </div>
                            </div>

                            <div className="text-right">
                              <p className="font-mono-tech text-[9px] tracking-[0.16em] text-[#1e3a2e]/60 uppercase">
                                Issued
                              </p>
                              <p className="font-mono-tech text-[11px] font-bold text-[#0f3d3e]">
                                {entry.timeframe}
                              </p>
                            </div>
                          </div>

                          {/* Recipient & Title */}
                          <div className="relative z-10 py-6">
                            <p className="font-mono-tech text-[9px] font-semibold tracking-[0.24em] text-[#1e3a2e]/65 uppercase">
                              Awarded To
                            </p>
                            <p className="font-editorial mt-1 text-2xl font-extrabold tracking-tight text-[#1e3a2e] uppercase sm:text-3xl">
                              Jay Shinde
                            </p>

                            <p className="mt-5 font-mono-tech text-[9px] font-semibold tracking-[0.22em] text-[#c87842] uppercase">
                              Credential Title
                            </p>
                            <h3 className="mt-1.5 text-lg font-bold leading-snug tracking-tight text-[#0f3d3e] sm:text-xl">
                              {entry.title}
                            </h3>
                          </div>

                          {/* Engraved Bottom Seal & ID */}
                          <div className="relative z-10 flex items-end justify-between gap-4 border-t border-[#0f3d3e]/15 pt-4">
                            <div className="min-w-0">
                              <p className="font-mono-tech text-[9px] tracking-[0.18em] text-[#1e3a2e]/60 uppercase">
                                {entry.credentialId ? 'Verification ID' : 'Source'}
                              </p>
                              <p className="mt-0.5 truncate font-mono-tech text-[11px] font-semibold text-[#0f3d3e]">
                                {entry.credentialId ?? 'LinkedIn Verified Record'}
                              </p>
                            </div>

                            {/* Metallic foil seal emblem */}
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#c87842] bg-[#0f3d3e] text-[#f3efe6] shadow-md">
                              <ShieldCheck className="h-5 w-5 text-[#c87842]" />
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </motion.div>
                </div>

                {/* Right: Swiss Editorial Telemetry & Verification */}
                <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5">
                  <div>
                    <p className="font-mono-tech text-[10px] font-semibold tracking-[0.22em] text-[#c87842] uppercase">
                      Specification
                    </p>

                    <dl className="mt-4 divide-y divide-[#f3efe6]/10 border-y border-[#f3efe6]/10 text-xs">
                      <div className="flex items-center justify-between py-2.5">
                        <dt className="font-mono-tech text-[10px] tracking-[0.14em] text-[#f3efe6]/50 uppercase">
                          Organization
                        </dt>
                        <dd className="font-semibold text-[#f3efe6]">{entry.issuer}</dd>
                      </div>
                      <div className="flex items-center justify-between py-2.5">
                        <dt className="font-mono-tech text-[10px] tracking-[0.14em] text-[#f3efe6]/50 uppercase">
                          Timeline
                        </dt>
                        <dd className="font-mono-tech text-[#df9866]">{entry.timeframe}</dd>
                      </div>
                      {entry.credentialId && (
                        <div className="flex items-center justify-between gap-4 py-2.5">
                          <dt className="shrink-0 font-mono-tech text-[10px] tracking-[0.14em] text-[#f3efe6]/50 uppercase">
                            Credential ID
                          </dt>
                          <dd className="truncate font-mono-tech text-[11px] text-[#f3efe6]/85">
                            {entry.credentialId}
                          </dd>
                        </div>
                      )}
                    </dl>

                    {/* Numbered Highlights */}
                    <div className="mt-6">
                      <p className="font-mono-tech text-[10px] font-semibold tracking-[0.22em] text-[#c87842] uppercase">
                        Key Highlights
                      </p>
                      <ol className="mt-3 space-y-2.5">
                        {entry.highlights.map((item, idx) => (
                          <li
                            key={`${entry.id}-spec-${idx}`}
                            className="flex items-baseline gap-3 text-[13px] leading-relaxed text-[#f3efe6]/85"
                          >
                            <span className="font-mono-tech text-[10px] font-bold text-[#c87842]">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ol>
                    </div>

                    {/* Disciplines */}
                    <div className="mt-6">
                      <p className="font-mono-tech text-[10px] font-semibold tracking-[0.22em] text-[#c87842] uppercase">
                        Competencies
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {entry.skills.map((skill) => (
                          <span
                            key={skill}
                            className="border border-[#f3efe6]/15 bg-white/[0.03] px-2.5 py-1 text-[11px] font-medium text-[#f3efe6]/85"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Direct Verification Link */}
                  {entry.credentialUrl && (
                    <div className="mt-8 border-t border-[#f3efe6]/12 pt-5">
                      <a
                        href={entry.credentialUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="group flex w-full items-center justify-between border border-[#c87842] bg-[#c87842] px-5 py-3 text-xs font-extrabold tracking-[0.14em] text-[#060e0c] uppercase transition-colors hover:bg-[#df9866]"
                      >
                        <span>Verify Official Record</span>
                        <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </a>
                    </div>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
