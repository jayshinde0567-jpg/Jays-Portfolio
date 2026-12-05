import React, { useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowUpRight, Maximize2 } from 'lucide-react';
import {
  AchievementEntry,
  CATEGORY_LABELS,
  CredentialCategory,
  JayProfile,
} from '../data/profile';
import { CompanyLogo } from './CompanyLogo';
import { CertificateModal } from './CertificateModal';
import { studioSound } from '../lib/studioSound';

interface AchievementsIndexProps {
  profile: JayProfile;
  reducedMotion: boolean;
}

type FilterOption = 'all' | CredentialCategory;

interface GlassCertCardProps {
  entry: AchievementEntry;
  index: number;
  reducedMotion: boolean;
  onSelect: (entry: AchievementEntry) => void;
}

const GlassCertCard: React.FC<GlassCertCardProps> = ({
  entry,
  index,
  reducedMotion,
  onSelect,
}) => {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const glareBg = useMotionTemplate`radial-gradient(320px circle at ${mouseX}px ${mouseY}px, rgba(243, 239, 230, 0.14), rgba(200, 120, 66, 0.06) 45%, transparent 80%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  return (
    <motion.article
      layout
      initial={
        reducedMotion
          ? false
          : { opacity: 0, y: 34, scale: 0.95, rotateX: 6 }
      }
      whileInView={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
      exit={reducedMotion ? undefined : { opacity: 0, scale: 0.96, y: 12 }}
      whileHover={reducedMotion ? undefined : { y: -6, scale: 1.012 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{
        duration: 0.6,
        delay: reducedMotion ? 0 : (index % 3) * 0.08,
        ease: [0.16, 1, 0.3, 1],
      }}
      style={{ transformPerspective: 1000 }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => studioSound.playTick(720, 0.008)}
      onClick={() => {
        studioSound.playClick();
        onSelect(entry);
      }}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          studioSound.playClick();
          onSelect(entry);
        }
      }}
      aria-label={`View certificate details for ${entry.title}`}
      className="group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-white/14 bg-gradient-to-br from-white/[0.075] via-[#0c3130]/38 to-[#132920]/45 p-6 shadow-[0_20px_50px_rgba(0,0,0,0.34),inset_0_1px_0_rgba(255,255,255,0.18)] backdrop-blur-2xl transition-colors duration-300 hover:border-[#c87842]/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c87842]"
    >
      {/* Dynamic cursor-tracking specular glass glare */}
      {!reducedMotion && (
        <motion.div
          aria-hidden="true"
          style={{ background: glareBg }}
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />
      )}

      {/* Subtle top edge sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-white/[0.1] to-transparent"
      />

      <div className="relative z-10">
        {/* Top Row: Company Logo + Issuer + Index */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="overflow-hidden rounded-xl border border-white/20 shadow-md transition-transform duration-300 group-hover:scale-105">
              <CompanyLogo logo={entry.logo} className="h-11 w-11" />
            </div>
            <div className="min-w-0">
              <span className="block font-mono-tech text-[10px] font-medium tracking-[0.14em] text-[#df9866] uppercase">
                {CATEGORY_LABELS[entry.category]}
              </span>
              <span className="block truncate text-[13px] font-semibold text-[#f3efe6]/90">
                {entry.issuer}
              </span>
            </div>
          </div>

          <span className="font-mono-tech text-xs font-medium text-[#c87842]/85">
            {String(index + 1).padStart(2, '0')}
          </span>
        </div>

        {/* Clean, Refined, Clearly Readable Title */}
        <h3 className="mt-4 text-[18px] font-semibold leading-snug tracking-[-0.015em] text-[#f3efe6] transition-colors group-hover:text-[#df9866]">
          {entry.title}
        </h3>

        <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#f3efe6]/60">
          <span className="font-mono-tech text-[11px] text-[#df9866]/90">
            {entry.timeframe}
          </span>
          {entry.credentialId && (
            <>
              <span aria-hidden="true">·</span>
              <span className="max-w-[190px] truncate font-mono-tech text-[11px]">
                ID {entry.credentialId}
              </span>
            </>
          )}
        </div>

        {/* Clean, Scannable Keypoints */}
        <ul className="mt-4 space-y-2 border-t border-white/10 pt-4">
          {entry.highlights.map((point, pIdx) => (
            <li
              key={`${entry.id}-hl-${pIdx}`}
              className="flex items-start gap-2.5 text-[13px] font-normal leading-relaxed text-[#f3efe6]/82"
            >
              <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#c87842]" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Bottom Skills + Subtle Inspect Hint */}
      <div className="relative z-10 mt-6 flex items-center justify-between gap-3 border-t border-white/10 pt-3.5">
        <div className="flex flex-wrap gap-1.5">
          {entry.skills.map((skill) => (
            <span
              key={skill}
              className="border border-white/12 bg-black/20 px-2 py-0.5 font-mono-tech text-[10px] font-medium text-[#f3efe6]/80"
            >
              {skill}
            </span>
          ))}
        </div>

        <span className="inline-flex shrink-0 items-center gap-1.5 font-mono-tech text-[10px] font-semibold tracking-[0.12em] text-[#c87842] uppercase opacity-80 transition-all duration-300 group-hover:translate-x-0.5 group-hover:opacity-100">
          <span>Inspect</span>
          <Maximize2 className="h-3 w-3" />
        </span>
      </div>
    </motion.article>
  );
};

export const AchievementsIndex: React.FC<AchievementsIndexProps> = ({
  profile,
  reducedMotion,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const [filter, setFilter] = useState<FilterOption>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 24,
    restDelta: 0.001,
  });

  const orbY1 = useTransform(smoothProgress, [0, 1], reducedMotion ? [0, 0] : [-40, 70]);
  const orbY2 = useTransform(smoothProgress, [0, 1], reducedMotion ? [0, 0] : [50, -60]);
  const headerY = useTransform(smoothProgress, [0, 0.45], reducedMotion ? [0, 0] : [20, 0]);
  const lineScaleX = useTransform(smoothProgress, [0.05, 0.75], [0.08, 1]);

  const counts = useMemo(() => {
    const map: Record<FilterOption, number> = {
      all: profile.entries.length,
      award: 0,
      certification: 0,
      simulation: 0,
    };
    for (const item of profile.entries) {
      map[item.category] += 1;
    }
    return map;
  }, [profile.entries]);

  const filteredEntries = useMemo(() => {
    if (filter === 'all') return profile.entries;
    return profile.entries.filter((entry) => entry.category === filter);
  }, [profile.entries, filter]);

  const selectedIndex = useMemo(
    () => filteredEntries.findIndex((e) => e.id === selectedId),
    [filteredEntries, selectedId]
  );

  const selectedEntry = selectedIndex >= 0 ? filteredEntries[selectedIndex] : null;

  const filterTabs: { id: FilterOption; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'certification', label: 'Certifications' },
    { id: 'award', label: '2× Hackathon Winner' },
    { id: 'simulation', label: 'Simulations' },
  ];

  return (
    <section
      id="achievements"
      ref={sectionRef}
      className="relative overflow-x-clip border-b border-[#f3efe6]/12 px-5 py-24 sm:px-10 sm:py-32"
    >
      {/* Scroll-linked ambient deep-teal & copper orbs */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          style={{ y: orbY1 }}
          className="absolute -left-24 top-20 h-96 w-96 rounded-full bg-[#0f3d3e]/55 blur-[120px]"
        />
        <motion.div
          style={{ y: orbY2 }}
          className="absolute right-0 top-1/2 h-80 w-80 rounded-full bg-[#c87842]/20 blur-[120px]"
        />
        <div className="absolute bottom-0 left-1/3 h-96 w-96 rounded-full bg-[#1e3a2e]/50 blur-[130px]" />
      </div>

      <div className="relative mx-auto max-w-[1600px]">
        {/* Section Header with subtle scroll entrance */}
        <motion.div
          style={{ y: headerY }}
          initial={reducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col justify-between gap-6 pb-8 lg:flex-row lg:items-end"
        >
          <div>
            <div className="flex items-center gap-3">
              <span className="h-0.5 w-8 bg-[#c87842]" />
              <p className="font-mono-tech text-[11px] font-semibold tracking-[0.22em] text-[#c87842] uppercase">
                02 — Credentials &amp; Certifications
              </p>
            </div>
            <h2 className="font-editorial mt-3 text-3xl font-bold leading-tight tracking-tight text-[#f3efe6] sm:text-5xl">
              Achievements <span className="text-[#c87842]">&amp;</span> Certifications
            </h2>
            <p className="mt-2 text-sm text-[#f3efe6]/65">
              Click any card to inspect the full credential record.
            </p>
          </div>

          <motion.a
            whileHover={reducedMotion ? undefined : { scale: 1.03 }}
            whileTap={reducedMotion ? undefined : { scale: 0.97 }}
            href={profile.linkedinUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 self-start rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold tracking-[0.08em] text-[#f3efe6]/90 uppercase backdrop-blur-xl transition-colors hover:border-[#c87842] lg:self-auto"
          >
            <span>LinkedIn Credentials</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-[#c87842]" />
          </motion.a>
        </motion.div>

        {/* Scroll-driven hairline progress rule */}
        <div className="mb-8 h-px w-full overflow-hidden bg-white/10">
          <motion.div
            style={{ scaleX: reducedMotion ? 1 : lineScaleX, transformOrigin: 'left' }}
            className="h-full w-full bg-gradient-to-r from-[#c87842] via-[#df9866] to-[#2f9a94]"
          />
        </div>

        {/* Refined Company Logo Strip */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="mb-7 flex flex-wrap items-center gap-4 rounded-2xl border border-white/12 bg-white/[0.035] px-5 py-3 backdrop-blur-xl"
        >
          <span className="font-mono-tech text-[10px] font-semibold tracking-[0.18em] text-[#c87842] uppercase">
            Certified By
          </span>
          <div className="flex flex-wrap items-center gap-5">
            {(
              [
                ['cognizant', 'Cognizant'],
                ['udemy', 'Udemy'],
                ['microsoft', 'Microsoft'],
                ['aws', 'AWS'],
                ['google-cloud', 'Google Cloud'],
                ['forage', 'Deloitte'],
              ] as const
            ).map(([logoId, label]) => (
              <div key={logoId} className="flex items-center gap-2">
                <CompanyLogo logo={logoId} className="h-7 w-7 rounded-md shadow-sm" />
                <span className="text-xs font-medium text-[#f3efe6]/85">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Animated iOS Glass Pill Filter Bar */}
        <div
          role="tablist"
          aria-label="Filter achievements"
          className="mb-9 inline-flex flex-wrap gap-1.5 rounded-2xl border border-white/15 bg-white/[0.05] p-1.5 backdrop-blur-xl"
        >
          {filterTabs.map((tab) => {
            const count = counts[tab.id];
            if (tab.id !== 'all' && count === 0) return null;
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => {
                  studioSound.playTick(620, 0.02);
                  setFilter(tab.id);
                }}
                className="relative cursor-pointer rounded-xl px-4 py-1.5 text-xs font-semibold tracking-[0.04em] transition-colors"
              >
                {active && (
                  <motion.span
                    layoutId="ios-glass-tab"
                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                    className="absolute inset-0 rounded-xl bg-[#f3efe6] shadow-md"
                  />
                )}
                <span className={`relative z-10 ${active ? 'text-[#060e0c]' : 'text-[#f3efe6]/80'}`}>
                  {tab.label}{' '}
                  <span className="font-mono-tech text-[11px] text-[#c87842]">
                    {String(count).padStart(2, '0')}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {/* iOS Liquid Glass Cards Grid with Choreographed Scroll Reveals */}
        <motion.div
          layout
          className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {filteredEntries.map((entry, idx) => (
              <GlassCertCard
                key={entry.id}
                entry={entry}
                index={idx}
                reducedMotion={reducedMotion}
                onSelect={(item) => setSelectedId(item.id)}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Click-to-View Certificate Lightbox Modal */}
      <CertificateModal
        entry={selectedEntry}
        totalCount={filteredEntries.length}
        currentIndex={selectedIndex}
        reducedMotion={reducedMotion}
        onClose={() => setSelectedId(null)}
        onPrev={() => {
          if (filteredEntries.length === 0) return;
          const prevIdx =
            (selectedIndex - 1 + filteredEntries.length) % filteredEntries.length;
          setSelectedId(filteredEntries[prevIdx].id);
        }}
        onNext={() => {
          if (filteredEntries.length === 0) return;
          const nextIdx = (selectedIndex + 1) % filteredEntries.length;
          setSelectedId(filteredEntries[nextIdx].id);
        }}
      />
    </section>
  );
};
