import React from 'react';

export type CompanyLogoId =
  | 'cognizant'
  | 'udemy'
  | 'microsoft'
  | 'aws'
  | 'forage'
  | 'google-cloud'
  | 'hackathon';

interface CompanyLogoProps {
  logo: CompanyLogoId;
  className?: string;
}

export const CompanyLogo: React.FC<CompanyLogoProps> = ({ logo, className = 'h-12 w-12' }) => {
  switch (logo) {
    case 'cognizant':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-label="Cognizant">
          <rect width="48" height="48" rx="12" fill="#000048" />
          {/* Cognizant signature faceted C-chevron prism */}
          <path d="M25.5 9L38 16.5L26 24L13.5 16.5L25.5 9Z" fill="#26EFE9" />
          <path d="M13.5 16.5L26 24L13.5 31.5V16.5Z" fill="#0076D6" />
          <path d="M25.5 39L38 31.5L26 24L13.5 31.5L25.5 39Z" fill="#2F78FF" />
          <path d="M26 24L38 16.5V31.5L26 24Z" fill="#000048" />
          <text
            x="24"
            y="45"
            textAnchor="middle"
            fill="#26EFE9"
            fontSize="6.5"
            fontWeight="800"
            fontFamily="sans-serif"
            letterSpacing="0.5"
          >
            COGNIZANT
          </text>
        </svg>
      );

    case 'udemy':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-label="Udemy">
          <rect width="48" height="48" rx="12" fill="#FFFFFF" />
          <path d="M24 8L16 12.6V16.6L24 12L32 16.6V12.6L24 8Z" fill="#A435F0" />
          <path
            d="M17.4 19V27.4C17.4 31.5 20.1 34.2 24 34.2C27.9 34.2 30.6 31.5 30.6 27.4V19H26.6V27.2C26.6 29.2 25.6 30.6 24 30.6C22.4 30.6 21.4 29.2 21.4 27.2V19H17.4Z"
            fill="#1C1D1F"
          />
          <text
            x="24"
            y="43"
            textAnchor="middle"
            fill="#1C1D1F"
            fontSize="6.5"
            fontWeight="800"
            fontFamily="sans-serif"
          >
            UDEMY
          </text>
        </svg>
      );

    case 'microsoft':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-label="Microsoft">
          <rect width="48" height="48" rx="12" fill="#141414" />
          <rect x="11" y="9" width="12" height="12" fill="#F25022" />
          <rect x="25" y="9" width="12" height="12" fill="#7FBA00" />
          <rect x="11" y="23" width="12" height="12" fill="#00A4EF" />
          <rect x="25" y="23" width="12" height="12" fill="#FFB900" />
          <text
            x="24"
            y="44"
            textAnchor="middle"
            fill="#F3EFE6"
            fontSize="6"
            fontWeight="800"
            fontFamily="sans-serif"
          >
            MICROSOFT
          </text>
        </svg>
      );

    case 'aws':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-label="Amazon Web Services">
          <rect width="48" height="48" rx="12" fill="#232F3E" />
          <text
            x="24"
            y="24"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="14"
            fontWeight="800"
            fontFamily="sans-serif"
          >
            AWS
          </text>
          <path
            d="M11 31C18 35.5 30 35.5 37 30.5"
            stroke="#FF9900"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M34 29.4L37.8 30.4L36.2 33.8"
            stroke="#FF9900"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'forage':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-label="Deloitte">
          <rect width="48" height="48" rx="12" fill="#000000" />
          {/* Deloitte iconic bold D + green dot */}
          <text
            x="21"
            y="28"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="22"
            fontWeight="900"
            fontFamily="sans-serif"
          >
            D
          </text>
          <circle cx="33.5" cy="25.5" r="3.6" fill="#86BC25" />
          <text
            x="24"
            y="42"
            textAnchor="middle"
            fill="#86BC25"
            fontSize="6.8"
            fontWeight="800"
            fontFamily="sans-serif"
            letterSpacing="0.4"
          >
            DELOITTE
          </text>
        </svg>
      );

    case 'google-cloud':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-label="Google Cloud">
          <rect width="48" height="48" rx="12" fill="#FFFFFF" />
          <path
            d="M30.5 20.6C29.4 17 26.2 14.5 22.3 14.5C17.6 14.5 13.8 18.3 13.8 23C13.8 23.4 13.8 23.7 13.9 24.1C11.4 24.8 9.6 27.1 9.6 29.7C9.6 33 12.2 35.6 15.5 35.6H31.7C35.4 35.6 38.4 32.6 38.4 28.9C38.4 25.4 35.7 22.4 32.2 22.2C31.7 21.6 31.1 21 30.5 20.6Z"
            fill="#4285F4"
          />
          <path
            d="M22.3 14.5C19.4 14.5 16.8 15.9 15.2 18.2L19.6 22.6C20.3 21.5 21.2 20.9 22.3 20.9C24 20.9 25.4 22.1 25.8 23.7H32.2C31.2 18.5 27.2 14.5 22.3 14.5Z"
            fill="#EA4335"
          />
          <path
            d="M15.5 35.6H24V29.5H15.5C14.3 29.5 13.3 28.5 13.3 27.3C13.3 26.1 14.3 25.1 15.5 25.1H17.4L13.9 21.6C11.4 22.6 9.6 25.1 9.6 28C9.6 32.2 12.2 35.6 15.5 35.6Z"
            fill="#FBBC05"
          />
          <path
            d="M24 35.6H31.7C35.4 35.6 38.4 32.6 38.4 28.9C38.4 26.8 37.4 24.9 35.9 23.7L31.2 28.4C30.6 29.1 29.6 29.5 28.6 29.5H24V35.6Z"
            fill="#34A853"
          />
        </svg>
      );

    case 'hackathon':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-label="2x Hackathon Winner">
          <rect width="48" height="48" rx="12" fill="#1E3A2E" />
          <path
            d="M15.5 12H32.5V21C32.5 25.7 28.7 29.5 24 29.5C19.3 29.5 15.5 25.7 15.5 21V12Z"
            stroke="#C87842"
            strokeWidth="2.8"
          />
          <path d="M15.5 14.5H11.5V19C11.5 21.4 13.2 23.2 15.5 23.2" stroke="#C87842" strokeWidth="2.5" />
          <path d="M32.5 14.5H36.5V19C36.5 21.4 34.8 23.2 32.5 23.2" stroke="#C87842" strokeWidth="2.5" />
          <path d="M24 29.5V35M17.5 35H30.5" stroke="#F3EFE6" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );
  }
};
