import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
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

  return (
    <AnimatePresence>
      {entry && (
        <motion.div
          key="cert-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#040c0a]/80 p-4 backdrop-blur-xl sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={entry.title}
        >
          <motion.div
            key={entry.id}
            initial={reducedMotion ? false : { opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl overflow-hidden rounded-[26px] border border-white/20 bg-gradient-to-br from-[#122e27]/95 via-[#0c2623]/95 to-[#081713]/95 shadow-[0_32px_90px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.22)]"
          >
            {/* Top Bar */}
            <div className="flex items-center justify-between border-b border-white/12 px-6 py-4">
              <div className="flex items-center gap-3">
                <CompanyLogo logo={entry.logo} className="h-9 w-9 rounded-lg shadow" />
                <div>
                  <p className="font-mono-tech text-[10px] font-medium tracking-[0.18em] text-[#df9866] uppercase">
                    {CATEGORY_LABELS[entry.category]} · {String(currentIndex + 1).padStart(2, '0')} /{' '}
                    {String(totalCount).padStart(2, '0')}
                  </p>
                  <p className="text-sm font-semibold text-[#f3efe6]">{entry.issuer}</p>
                </div>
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
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-[#f3efe6]/80 transition-colors hover:border-[#c87842] hover:text-[#f3efe6]"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        studioSound.playTick(620, 0.02);
                        onNext();
                      }}
                      aria-label="Next certificate"
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-[#f3efe6]/80 transition-colors hover:border-[#c87842] hover:text-[#f3efe6]"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close certificate preview"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-[#f3efe6]/80 transition-colors hover:border-[#c87842] hover:bg-[#c87842] hover:text-[#060e0c]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Certificate Image or Crisp Credential Document View */}
            <div className="p-6 sm:p-8">
              {entry.certificateImage ? (
                <div className="overflow-hidden rounded-2xl border border-white/15 bg-[#060e0c]">
                  <img
                    src={entry.certificateImage}
                    alt={`${entry.title} certificate`}
                    className="max-h-[54vh] w-full object-contain"
                  />
                </div>
              ) : (
                <div className="relative overflow-hidden rounded-2xl border border-[#c87842]/30 bg-gradient-to-br from-[#f3efe6] to-[#e7dfd0] p-6 text-[#0f3d3e] shadow-inner sm:p-8">
                  <div className="flex items-start justify-between gap-4 border-b border-[#0f3d3e]/15 pb-5">
                    <div className="flex items-center gap-3.5">
                      <CompanyLogo logo={entry.logo} className="h-12 w-12 rounded-xl shadow-md" />
                      <div>
                        <p className="font-mono-tech text-[10px] font-semibold tracking-[0.18em] text-[#c87842] uppercase">
                          Verified Record · {entry.timeframe}
                        </p>
                        <p className="text-base font-bold text-[#1e3a2e]">{entry.issuer}</p>
                      </div>
                    </div>
                    <span className="font-mono-tech rounded-full border border-[#0f3d3e]/20 px-3 py-1 text-[10px] font-semibold tracking-[0.14em] text-[#0f3d3e] uppercase">
                      Jay Shinde
                    </span>
                  </div>

                  <h3 className="mt-6 text-xl font-bold leading-snug tracking-tight text-[#0f3d3e] sm:text-2xl">
                    {entry.title}
                  </h3>

                  {entry.credentialId && (
                    <p className="mt-2 font-mono-tech text-xs font-medium text-[#1e3a2e]/75">
                      Credential ID: {entry.credentialId}
                    </p>
                  )}

                  <ul className="mt-5 space-y-2 border-t border-[#0f3d3e]/12 pt-4">
                    {entry.highlights.map((item, idx) => (
                      <li
                        key={`${entry.id}-modal-hl-${idx}`}
                        className="flex items-start gap-2.5 text-sm font-medium text-[#1e3a2e]/90"
                      >
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#c87842]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Footer details & official link */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap gap-2">
                  {entry.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg border border-white/12 bg-white/[0.06] px-3 py-1 text-xs font-medium text-[#f3efe6]/85"
                    >
                      {skill}
                    </span>
                  ))}
                </div>

                {entry.credentialUrl && (
                  <a
                    href={entry.credentialUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#c87842] px-5 py-2.5 text-xs font-bold tracking-[0.06em] text-[#060e0c] transition-colors hover:bg-[#df9866]"
                  >
                    <span>Verify on LinkedIn</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
