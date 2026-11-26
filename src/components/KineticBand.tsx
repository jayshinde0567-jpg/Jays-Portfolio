import React from 'react';
import { JayProfile } from '../data/profile';

interface KineticBandProps {
  profile: JayProfile;
}

export const KineticBand: React.FC<KineticBandProps> = ({ profile }) => {
  const items = [
    profile.name,
    'CREDENTIALS',
    'CERTIFICATIONS',
    'EDUCATION',
    'PROJECTS',
    profile.editionCode,
  ];

  const row = (
    <div className="flex shrink-0 items-center gap-8 pr-8">
      {items.map((text, idx) => (
        <React.Fragment key={`${text}-${idx}`}>
          <span className="font-editorial text-2xl font-extrabold tracking-tight text-[#f3efe6] uppercase sm:text-4xl">
            {text}
          </span>
          <span className="h-2 w-2 bg-[#c87842]" />
        </React.Fragment>
      ))}
    </div>
  );

  return (
    <div
      aria-hidden="true"
      className="overflow-hidden border-y border-[#f3efe6]/12 bg-[#0f3d3e]/35 py-5 select-none"
    >
      <div className="animate-marquee">
        {row}
        {row}
      </div>
    </div>
  );
};
