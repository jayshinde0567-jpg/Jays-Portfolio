import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import {
  CATEGORY_LABELS,
  CredentialCategory,
  JayProfile,
} from '../data/profile';
import { CompanyLogo } from './CompanyLogo';
import { studioSound } from '../lib/studioSound';

interface AchievementsIndexProps {
  profile: JayProfile;
  reducedMotion: boolean;
}

type FilterOption = 'all' | CredentialCategory;

export const AchievementsIndex: React.FC<AchievementsIndexProps> = ({
  profile,
  reducedMotion,
}) => {
  const [filter, setFilter] = useState<FilterOption>('all');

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

  const filterTabs: { id: FilterOption; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'certification', label: 'Certifications' },
    { id: 'award', label: '2× Hackathon Winner' },
    { id: 'simulation', label: 'Simulations' },
  ];

  return (
    <section
      id="achievements"
      className="relative overflow-hidden border-b border-[#f3efe6]/12 px-5 py-24 sm:px-10 sm:py-32"
    >
      {/* Subtle ambient deep-teal & copper orbs behind iOS glass cards */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-24 top-24 h-96 w-96 rounded-full bg-[#0f3d3e]/55 blur-[120px]" />
        <div className="absolute right-0 top-1/2 h-80 w-80 rounded-full bg-[#c87842]/20 blur-[120px]" />
        <div className="absolute bottom-0 left-1/3 h-96 w-96 rounded-full bg-[#1e3a2e]/50 blur-[130px]" />
      </div>

      <div className="relative mx-auto max-w-[1600px]">
        {/* Section Header */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col justify-between gap-8 pb-10 lg:flex-row lg:items-end"
        >
          <div>
            <div className="flex items-center gap-3">
              <span className="h-0.5 w-8 bg-[#c87842]" />
              <p className="font-mono-tech text-[11px] font-semibold tracking-[0.24em] text-[#c87842] uppercase">
                02 — 2× Hackathon Winner &amp; Certifications
              </p>
            </div>
            <h2 className="font-editorial mt-4 text-4xl font-extrabold leading-[0.94] tracking-tight text-[#f3efe6] uppercase sm:text-6xl lg:text-7xl">
              Achievements <span className="text-[#c87842]">&amp;</span> Certs
            </h2>
          </div>

          <motion.a
            whileHover={reducedMotion ? undefined : { scale: 1.03 }}
            whileTap={reducedMotion ? undefined : { scale: 0.97 }}
            href={profile.linkedinUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 self-start rounded-2xl border border-white/20 bg-white/5 px-5 py-3 text-xs font-bold tracking-[0.14em] text-[#f3efe6] uppercase backdrop-blur-xl transition-colors hover:border-[#c87842] lg:self-auto"
          >
            <span>LinkedIn Credentials</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-[#c87842]" />
          </motion.a>
        </motion.div>

        {/* Prominent Company Logo Bar across all verified issuers */}
        <div className="mb-8 flex flex-wrap items-center gap-4 rounded-2xl border border-white/15 bg-white/[0.04] px-5 py-3.5 backdrop-blur-xl">
          <span className="font-mono-tech text-[11px] font-bold tracking-[0.18em] text-[#c87842] uppercase">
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
                ['forage', 'Deloitte / Forage'],
              ] as const
            ).map(([logoId, label]) => (
              <div key={logoId} className="flex items-center gap-2">
                <CompanyLogo logo={logoId} className="h-8 w-8 rounded-lg shadow" />
                <span className="text-xs font-extrabold tracking-wide text-[#f3efe6]/90 uppercase">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Animated iOS Glass Pill Filter Bar */}
        <div
          role="tablist"
          aria-label="Filter achievements"
          className="mb-10 inline-flex flex-wrap gap-1.5 rounded-2xl border border-white/15 bg-white/[0.06] p-1.5 backdrop-blur-xl"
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
                className="relative cursor-pointer rounded-xl px-4 py-2 text-xs font-extrabold tracking-[0.12em] uppercase transition-colors"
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
                  <span className="text-[#c87842]">
                    {String(count).padStart(2, '0')}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {/* iOS Liquid Glass Cards Grid with Company Logos */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredEntries.map((entry, idx) => (
            <motion.article
              key={entry.id}
              layout
              initial={reducedMotion ? false : { opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={reducedMotion ? undefined : { y: -7, scale: 1.015 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.45,
                delay: reducedMotion ? 0 : idx * 0.05,
                ease: [0.22, 1, 0.36, 1],
              }}
              onMouseEnter={() => studioSound.playTick(760, 0.008)}
              className="group relative flex flex-col justify-between overflow-hidden rounded-[26px] border border-white/20 bg-gradient-to-br from-white/[0.12] via-[#0f3d3e]/40 to-[#1e3a2e]/45 p-7 shadow-[0_24px_54px_rgba(0,0,0,0.42),inset_0_1px_0_rgba(255,255,255,0.28)] backdrop-blur-2xl"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-white/[0.14] to-transparent opacity-80 transition-opacity group-hover:opacity-100"
              />

              <div className="relative z-10">
                {/* Company Logo + Issuer + Index */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div className="overflow-hidden rounded-2xl border border-white/25 shadow-lg">
                      <CompanyLogo logo={entry.logo} className="h-14 w-14" />
                    </div>
                    <div>
                      <span className="block font-mono-tech text-[10px] font-bold tracking-[0.16em] text-[#c87842] uppercase">
                        {CATEGORY_LABELS[entry.category]}
                      </span>
                      <span className="text-sm font-extrabold tracking-wide text-[#f3efe6] uppercase">
                        {entry.issuer}
                      </span>
                    </div>
                  </div>
                  <span className="font-editorial text-2xl font-extrabold text-[#c87842]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                </div>

                {/* Bold Title & Issuer */}
                <h3 className="font-editorial mt-5 text-2xl font-extrabold leading-tight text-[#f3efe6] uppercase transition-colors group-hover:text-[#df9866]">
                  {entry.title}
                </h3>
                <p className="mt-1.5 text-sm font-bold text-[#f3efe6]/80">
                  {entry.issuer} ·{' '}
                  <span className="font-mono-tech text-[#c87842]">{entry.timeframe}</span>
                </p>

                {entry.credentialId && (
                  <p className="mt-1.5 truncate font-mono-tech text-[11px] font-medium text-[#f3efe6]/55">
                    ID: {entry.credentialId}
                  </p>
                )}

                {/* Bold Crystal-Clear Keypoints */}
                <ul className="mt-5 space-y-2.5 border-t border-white/15 pt-5">
                  {entry.highlights.map((point, pIdx) => (
                    <li
                      key={`${entry.id}-hl-${pIdx}`}
                      className="flex items-start gap-2.5 text-sm font-bold leading-snug text-[#f3efe6]"
                    >
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#c87842]" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="relative z-10 mt-7 flex items-center justify-between gap-3 border-t border-white/15 pt-4">
                <div className="flex flex-wrap gap-1.5">
                  {entry.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg border border-white/15 bg-black/20 px-2.5 py-1 text-[11px] font-bold tracking-wide text-[#f3efe6]/90 uppercase"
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
                    aria-label={`Verify ${entry.title}`}
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10 text-[#f3efe6] transition-all group-hover:border-[#c87842] group-hover:bg-[#c87842] group-hover:text-[#060e0c]"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                )}
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
};
