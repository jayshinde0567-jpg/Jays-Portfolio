import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight, Code2, Eye, EyeOff } from 'lucide-react';
import { JayProfile } from '../data/profile';
import { studioSound } from '../lib/studioSound';

interface WorkShowcaseProps {
  profile: JayProfile;
  reducedMotion: boolean;
}

function getEmbedSrc(url: string): string {
  if (url.includes('streamlit.app') && !url.includes('embed=true')) {
    return url.includes('?') ? `${url}&embed=true` : `${url}?embed=true`;
  }
  return url;
}

export const WorkShowcase: React.FC<WorkShowcaseProps> = ({
  profile,
  reducedMotion,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const [selectedRole, setSelectedRole] = useState<string>('ALL');
  const [activeId, setActiveId] = useState<string>(profile.projects[0]?.id ?? '');
  const [showEmbed, setShowEmbed] = useState<boolean>(true);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const stageY = useTransform(scrollYProgress, [0, 1], reducedMotion ? [0, 0] : [28, -28]);

  const roles = useMemo(() => {
    const set = new Set<string>(['ALL']);
    profile.projects.forEach((p) => {
      if (p.role) set.add(p.role.toUpperCase());
    });
    return Array.from(set);
  }, [profile.projects]);

  const visibleProjects = useMemo(() => {
    if (selectedRole === 'ALL') return profile.projects;
    return profile.projects.filter((p) => p.role.toUpperCase() === selectedRole);
  }, [profile.projects, selectedRole]);

  const activeProject =
    visibleProjects.find((p) => p.id === activeId) ?? visibleProjects[0] ?? profile.projects[0];

  return (
    <section
      id="work"
      ref={sectionRef}
      className="relative mx-auto max-w-[1600px] overflow-x-clip px-5 py-24 sm:px-10 sm:py-32"
    >
      {/* Subtle floating studio ambient glow & geometric accent */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute right-10 top-16 h-72 w-72 rounded-full bg-[#0f3d3e]/45 blur-[120px]" />
        <motion.div
          animate={reducedMotion ? undefined : { y: [-8, 10, -8], rotate: [0, 15, 0] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute right-[12%] top-20 hidden opacity-50 lg:block"
        >
          <svg viewBox="0 0 28 28" fill="none" className="h-7 w-7">
            <path
              d="M14 2C14.6 9.3 18.7 13.4 26 14C18.7 14.6 14.6 18.7 14 26C13.4 18.7 9.3 14.6 2 14C9.3 13.4 13.4 9.3 14 2Z"
              fill="#c87842"
            />
          </svg>
        </motion.div>
      </div>
      {/* Header */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col justify-between gap-8 border-b border-[#f3efe6]/15 pb-10 lg:flex-row lg:items-end"
      >
        <div>
          <div className="flex items-center gap-3">
            <span className="h-0.5 w-8 bg-[#c87842]" />
            <p className="font-mono-tech text-[11px] font-semibold tracking-[0.24em] text-[#c87842] uppercase">
              03 — Selected Work
            </p>
          </div>
          <h2 className="font-editorial mt-4 text-4xl font-extrabold leading-[0.94] tracking-tight text-[#f3efe6] uppercase sm:text-6xl lg:text-7xl">
            Work I&apos;ve <span className="text-[#c87842]">Made</span>
          </h2>
        </div>

        <p className="font-mono-tech text-xs font-bold tracking-[0.16em] text-[#f3efe6]/60 uppercase">
          {String(profile.projects.length).padStart(2, '0')} Live Deployments
        </p>
      </motion.div>

      {/* Torque Studio /work style discipline selector */}
      <div className="mt-8 flex flex-wrap gap-3 border-b border-[#f3efe6]/12 pb-6">
        {roles.map((role) => {
          const isSelected = selectedRole === role;
          return (
            <button
              key={role}
              type="button"
              onClick={() => {
                studioSound.playTick(640, 0.02);
                setSelectedRole(role);
              }}
              className="relative cursor-pointer px-4 py-2 text-xs font-extrabold tracking-[0.14em] uppercase"
            >
              {isSelected && (
                <motion.span
                  layoutId="work-role-pill"
                  transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                  className="absolute inset-0 border border-[#c87842] bg-[#c87842]/18"
                />
              )}
              <span className={`relative z-10 ${isSelected ? 'text-[#f3efe6]' : 'text-[#f3efe6]/55 hover:text-[#f3efe6]'}`}>
                {role}
              </span>
            </button>
          );
        })}
      </div>

      {/* Split Selection + Scroll-Parallax Live Preview Stage */}
      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
        <div className="divide-y divide-[#f3efe6]/12 border-y border-[#f3efe6]/12 lg:col-span-5">
          {visibleProjects.map((proj, idx) => {
            const selected = activeProject?.id === proj.id;
            return (
              <motion.div
                key={proj.id}
                initial={reducedMotion ? false : { opacity: 0, x: -14 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                onMouseEnter={() => {
                  studioSound.playTick(720, 0.01);
                  setActiveId(proj.id);
                }}
                onClick={() => {
                  studioSound.playTick(600, 0.02);
                  setActiveId(proj.id);
                }}
                className="group relative cursor-pointer py-6 transition-colors"
              >
                {selected && (
                  <motion.span
                    layoutId="work-active-rail"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-y-2 left-0 w-1 bg-[#c87842]"
                  />
                )}

                <div className="flex items-start justify-between gap-4 pl-4">
                  <div className="flex items-baseline gap-4">
                    <span
                      className={`font-editorial text-2xl font-extrabold transition-colors sm:text-3xl ${
                        selected ? 'text-[#c87842]' : 'text-[#f3efe6]/35 group-hover:text-[#c87842]'
                      }`}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div>
                      <h3
                        className={`font-editorial text-xl font-extrabold uppercase transition-colors sm:text-2xl ${
                          selected ? 'text-[#f3efe6]' : 'text-[#f3efe6]/70 group-hover:text-[#f3efe6]'
                        }`}
                      >
                        {proj.title}
                      </h3>
                      <p className="mt-1 font-mono-tech text-[11px] font-semibold tracking-[0.14em] text-[#f3efe6]/55 uppercase">
                        {proj.role} · {proj.year}
                      </p>
                      {proj.liveUrl && (
                        <a
                          href={proj.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="mt-2 inline-flex items-center gap-1 font-mono-tech text-[11px] font-bold text-[#c87842] underline decoration-[#c87842]/50 underline-offset-4 hover:text-[#df9866]"
                        >
                          <span className="truncate max-w-[260px] sm:max-w-xs">
                            {proj.liveUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                          </span>
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        <motion.div style={{ y: stageY }} className="lg:sticky lg:top-20 lg:col-span-7">
          {activeProject && (
            <AnimatePresence mode="wait">
              <motion.article
                key={activeProject.id}
                initial={reducedMotion ? false : { opacity: 0, y: 18, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -14, scale: 0.985 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="relative overflow-hidden border border-[#f3efe6]/20 bg-gradient-to-br from-[#0f3d3e]/55 via-[#0b1914] to-[#1e3a2e]/45 p-6 shadow-[0_30px_70px_rgba(0,0,0,0.5)] sm:p-8"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f3efe6]/15 pb-4">
                  <span className="font-mono-tech text-xs font-bold tracking-[0.2em] text-[#c87842] uppercase">
                    LIVE DEPLOYMENT // {activeProject.year}
                  </span>
                  <div className="flex items-center gap-3">
                    {activeProject.liveUrl && (
                      <button
                        type="button"
                        onClick={() => setShowEmbed((v) => !v)}
                        className="inline-flex cursor-pointer items-center gap-1.5 border border-[#f3efe6]/20 px-3 py-1 font-mono-tech text-[10px] font-bold tracking-[0.14em] text-[#f3efe6]/85 uppercase transition-colors hover:border-[#c87842]"
                      >
                        {showEmbed ? (
                          <>
                            <EyeOff className="h-3 w-3 text-[#c87842]" />
                            <span>Hide Frame</span>
                          </>
                        ) : (
                          <>
                            <Eye className="h-3 w-3 text-[#c87842]" />
                            <span>Embed Live</span>
                          </>
                        )}
                      </button>
                    )}
                    <span className="font-mono-tech text-xs font-bold text-[#f3efe6]/60">
                      {activeProject.role}
                    </span>
                  </div>
                </div>

                <h3 className="font-editorial mt-5 text-2xl font-extrabold leading-tight text-[#f3efe6] uppercase sm:text-3xl">
                  {activeProject.title}
                </h3>

                <p className="mt-3 text-sm font-semibold leading-relaxed text-[#f3efe6]/82 sm:text-base">
                  {activeProject.summary}
                </p>

                {/* Embedded Live App Viewport */}
                {showEmbed && activeProject.liveUrl && (
                  <div className="mt-5 overflow-hidden border border-[#f3efe6]/20 bg-[#060e0c]">
                    <div className="flex items-center justify-between border-b border-[#f3efe6]/12 bg-[#0b1914] px-3 py-2">
                      <span className="truncate font-mono-tech text-[11px] text-[#f3efe6]/70">
                        {activeProject.liveUrl}
                      </span>
                      <a
                        href={activeProject.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex shrink-0 items-center gap-1 font-mono-tech text-[10px] font-bold tracking-[0.12em] text-[#c87842] uppercase hover:text-[#df9866]"
                      >
                        <span>Full Tab</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </a>
                    </div>
                    <iframe
                      title={activeProject.title}
                      src={getEmbedSrc(activeProject.liveUrl)}
                      loading="lazy"
                      className="h-[340px] w-full border-0 bg-[#060e0c] sm:h-[380px]"
                      allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    />
                  </div>
                )}

                <div className="mt-5 flex flex-wrap gap-2">
                  {activeProject.stack.map((tech) => (
                    <motion.span
                      key={tech}
                      whileHover={reducedMotion ? undefined : { scale: 1.06 }}
                      className="border border-[#f3efe6]/25 bg-black/25 px-3 py-1 text-xs font-bold tracking-wide text-[#f3efe6] uppercase"
                    >
                      {tech}
                    </motion.span>
                  ))}
                </div>

                {(activeProject.liveUrl || activeProject.repoUrl) && (
                  <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-[#f3efe6]/15 pt-5">
                    {activeProject.liveUrl && (
                      <a
                        href={activeProject.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 bg-[#c87842] px-5 py-2.5 text-xs font-extrabold tracking-[0.14em] text-[#060e0c] uppercase transition-colors hover:bg-[#df9866]"
                      >
                        <span>Open Live Project</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </a>
                    )}

                    {activeProject.repoUrl && (
                      <a
                        href={activeProject.repoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 border border-[#f3efe6]/25 px-4 py-2.5 text-xs font-bold tracking-[0.14em] text-[#f3efe6] uppercase transition-colors hover:border-[#c87842]"
                      >
                        <Code2 className="h-4 w-4 text-[#c87842]" />
                        <span>Source Code</span>
                      </a>
                    )}
                  </div>
                )}
              </motion.article>
            </AnimatePresence>
          )}
        </motion.div>
      </div>
    </section>
  );
};
