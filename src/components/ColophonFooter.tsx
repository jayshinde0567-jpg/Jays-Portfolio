import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Mail, Phone, RotateCcw } from 'lucide-react';
import { JayProfile } from '../data/profile';

interface ColophonFooterProps {
  profile: JayProfile;
  reducedMotion: boolean;
  onReplay: () => void;
}

export const ColophonFooter: React.FC<ColophonFooterProps> = ({
  profile,
  reducedMotion,
  onReplay,
}) => {
  return (
    <footer
      id="colophon"
      className="relative overflow-hidden border-t border-[#f3efe6]/15 bg-gradient-to-br from-[#0b231d] via-[#0f3d3e]/80 to-[#1e3a2e]/90 px-5 py-20 sm:px-10 sm:py-28"
    >
      {/* Ambient studio radial glow behind the iOS glass Connect panel */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-24 top-0 h-96 w-96 rounded-full bg-[#c87842]/24 blur-[120px]" />
        <div className="absolute right-10 bottom-0 h-96 w-96 rounded-full bg-[#0f3d3e]/85 blur-[120px]" />
        <div className="absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#1e3a2e]/65 blur-[130px]" />
      </div>

      {/* Subtle Floating Architectural Elements */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          animate={
            reducedMotion
              ? undefined
              : { y: [-10, 10, -10], rotate: [0, 18, 0] }
          }
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute right-[10%] top-12 hidden opacity-75 md:block"
        >
          <svg viewBox="0 0 36 36" fill="none" className="h-9 w-9 drop-shadow-[0_0_12px_rgba(200,120,66,0.65)]">
            <path
              d="M18 2C18.7 11.4 24.6 17.3 34 18C24.6 18.7 18.7 24.6 18 34C17.3 24.6 11.4 18.7 2 18C11.4 17.3 17.3 11.4 18 2Z"
              fill="#c87842"
            />
          </svg>
        </motion.div>

        <motion.div
          animate={
            reducedMotion
              ? undefined
              : { y: [8, -10, 8], x: [-4, 4, -4] }
          }
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute right-[22%] top-12 hidden rounded-full border border-white/20 bg-white/[0.08] px-4 py-1.5 backdrop-blur-xl lg:block"
        >
          <span className="font-mono-tech text-[10px] font-bold tracking-[0.2em] text-[#f3efe6]/85 uppercase">
            Mumbai · India · Available
          </span>
        </motion.div>

        <motion.div
          animate={
            reducedMotion
              ? undefined
              : { y: [-8, 12, -8], rotate: [0, -25, 0] }
          }
          transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute left-[46%] bottom-8 hidden h-20 w-20 rounded-full border border-[#c87842]/30 md:block"
        >
          <div className="m-3 h-14 w-14 rounded-full border border-[#f3efe6]/15" />
        </motion.div>
      </div>

      {/* Separated iOS Frosted Liquid Glass Connect Card */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 mx-auto max-w-[1600px] overflow-hidden rounded-[30px] border border-white/20 bg-gradient-to-br from-white/[0.12] via-[#0f3d3e]/45 to-[#1e3a2e]/50 p-7 shadow-[0_28px_70px_rgba(0,0,0,0.48),inset_0_1px_0_rgba(255,255,255,0.28)] backdrop-blur-2xl sm:p-12"
      >
        {/* Top specular glass sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-white/[0.14] to-transparent"
        />

        <div className="relative z-10 grid gap-12 lg:grid-cols-12 lg:items-end">
          {/* Left Identity + Direct Contact Cards */}
          <div className="lg:col-span-7">
            <div className="flex items-center gap-3">
              <span className="h-0.5 w-8 bg-[#c87842]" />
              <p className="font-mono-tech text-[11px] font-semibold tracking-[0.24em] text-[#c87842] uppercase">
                04 — Connect
              </p>
            </div>
            <p className="font-editorial mt-4 text-4xl font-extrabold tracking-tight text-[#f3efe6] uppercase sm:text-6xl">
              {profile.name}
            </p>
            <p className="mt-2 text-sm font-bold text-[#f3efe6]/80">
              {profile.headline} · {profile.descriptor}
            </p>

            {/* Direct Contact Tiles */}
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <motion.a
                whileHover={reducedMotion ? undefined : { y: -4, scale: 1.015 }}
                whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                href={`tel:${profile.phone}`}
                className="group flex items-center gap-4 rounded-2xl border border-white/25 bg-white/[0.08] px-5 py-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-xl transition-colors hover:border-[#c87842]"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#c87842]/20 text-[#c87842] transition-colors group-hover:bg-[#c87842] group-hover:text-[#060e0c]">
                  <Phone className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <span className="block font-mono-tech text-[10px] font-bold tracking-[0.16em] text-[#c87842] uppercase">
                    Phone
                  </span>
                  <span className="block truncate text-base font-extrabold text-[#f3efe6]">
                    +91 {profile.phone}
                  </span>
                </div>
              </motion.a>

              <motion.a
                whileHover={reducedMotion ? undefined : { y: -4, scale: 1.015 }}
                whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                href={`mailto:${profile.email}`}
                className="group flex items-center gap-4 rounded-2xl border border-white/25 bg-white/[0.08] px-5 py-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-xl transition-colors hover:border-[#c87842]"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#c87842]/20 text-[#c87842] transition-colors group-hover:bg-[#c87842] group-hover:text-[#060e0c]">
                  <Mail className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <span className="block font-mono-tech text-[10px] font-bold tracking-[0.16em] text-[#c87842] uppercase">
                    Gmail
                  </span>
                  <span className="block truncate text-sm font-extrabold text-[#f3efe6] sm:text-base">
                    {profile.email}
                  </span>
                </div>
              </motion.a>
            </div>
          </div>

          {/* Right Actions */}
          <div className="flex flex-col gap-5 lg:col-span-5 lg:items-end lg:text-right">
            <div className="flex flex-wrap gap-3">
              <motion.a
                whileHover={reducedMotion ? undefined : { y: -3, scale: 1.02 }}
                whileTap={reducedMotion ? undefined : { scale: 0.97 }}
                href={profile.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-2xl bg-[#c87842] px-6 py-3 text-xs font-extrabold tracking-[0.14em] text-[#060e0c] uppercase shadow-lg transition-colors hover:bg-[#df9866]"
              >
                <span>LinkedIn Profile</span>
                <ArrowUpRight className="h-4 w-4" />
              </motion.a>

              <motion.button
                whileHover={reducedMotion ? undefined : { y: -3, scale: 1.02 }}
                whileTap={reducedMotion ? undefined : { scale: 0.97 }}
                type="button"
                onClick={onReplay}
                className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-white/25 bg-white/[0.1] px-5 py-3 text-xs font-extrabold tracking-[0.14em] text-[#f3efe6] uppercase backdrop-blur-xl transition-colors hover:border-[#c87842] hover:text-[#c87842]"
              >
                <RotateCcw className="h-3.5 w-3.5 text-[#c87842]" />
                <span>Replay Drop</span>
              </motion.button>
            </div>

            <p className="font-mono-tech text-[11px] font-semibold tracking-[0.16em] text-[#f3efe6]/65 uppercase">
              {profile.editionCode} · #1E3A2E · #0F3D3E · #C87842
            </p>
          </div>
        </div>
      </motion.div>
    </footer>
  );
};
