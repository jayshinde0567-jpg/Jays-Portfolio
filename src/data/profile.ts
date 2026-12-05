import { CompanyLogoId } from '../components/CompanyLogo';

export type CredentialCategory =
  | 'certification'
  | 'award'
  | 'simulation';

export interface AchievementEntry {
  id: string;
  indexNumber: string;
  category: CredentialCategory;
  logo: CompanyLogoId;
  title: string;
  issuer: string;
  timeframe: string;
  credentialId?: string;
  credentialUrl?: string;
  certificateImage?: string;
  highlights: string[];
  skills: string[];
}

export interface WorkProject {
  id: string;
  indexNumber: string;
  title: string;
  role: string;
  year: string;
  summary: string;
  stack: string[];
  liveUrl?: string;
  repoUrl?: string;
}

export interface JayProfile {
  name: string;
  firstName: string;
  lastName: string;
  headline: string;
  descriptor: string;
  location: string;
  phone: string;
  email: string;
  linkedinUrl: string;
  linkedinHandle: string;
  editionCode: string;
  photoUrl: string | null;
  statement: string;
  colophonNote: string;
  entries: AchievementEntry[];
  projects: WorkProject[];
}

export const CATEGORY_LABELS: Record<CredentialCategory, string> = {
  certification: 'Certification',
  award: '2× Hackathon Winner',
  simulation: 'Job Simulation',
};

export const DEFAULT_PROFILE: JayProfile = {
  name: 'Jay Shinde',
  firstName: 'JAY',
  lastName: 'SHINDE',
  headline: 'Computer Engineering Student',
  descriptor: 'at Don Bosco Institute Of Technology Mumbai',
  location: 'Mumbai, India',
  phone: '7021359302',
  email: 'jay.shinde0567@gmail.com',
  linkedinUrl: 'https://www.linkedin.com/in/jay-shinde-473537409/',
  linkedinHandle: 'in/jay-shinde-473537409',
  editionCode: 'JS // 01',
  photoUrl: `${import.meta.env.BASE_URL}jay-photo.jpg`,
  statement:
    'Computer Engineering Student at Don Bosco Institute Of Technology Mumbai | Google Cloud Certified (19 Badges • 63 Skills) | Building ColorCal Pro | Building Smart Helmet – IoT Rider Safety System & Interactive 3D Digital Twin Simulation | 2× Hackathon Winner 🏆 | Cloud Computing & Software Development Enthusiast',
  colophonNote: 'Personal portfolio of Jay Shinde.',
  entries: [
    {
      id: 'hack-2x',
      indexNumber: '01',
      category: 'award',
      logo: 'hackathon',
      title: '2× Hackathon Winner',
      issuer: 'Competitive Hackathons',
      timeframe: '2 Wins',
      credentialUrl: 'https://www.linkedin.com/in/jay-shinde-473537409/',
      highlights: [
        '2× Hackathon Winner across competitive software & hardware builds',
        'Rapid end-to-end prototyping, architecture & live product pitch',
      ],
      skills: ['2× Winner', 'Rapid Prototyping'],
    },
    {
      id: 'cert-cognizant',
      indexNumber: '02',
      category: 'certification',
      logo: 'cognizant',
      title: 'Agent Academy – Agent Foundations',
      issuer: 'Cognizant',
      timeframe: 'Issued Nov 2026',
      credentialUrl: 'https://www.linkedin.com/in/jay-shinde-473537409/details/certifications/',
      highlights: [
        'Agentic AI Development & autonomous workflow foundations',
        'Multi-step AI agent reasoning & orchestration concepts',
      ],
      skills: ['Agentic AI Development', 'AI Agents', '+6 Skills'],
    },
    {
      id: 'cert-udemy',
      indexNumber: '03',
      category: 'certification',
      logo: 'udemy',
      title: 'The Web Developer Bootcamp 2026',
      issuer: 'Udemy',
      timeframe: '2026',
      credentialId: 'UC-05a06313-585d-482f-87fc-e677889ca2a9',
      credentialUrl: 'https://www.linkedin.com/in/jay-shinde-473537409/details/certifications/',
      highlights: [
        'Modern full-stack JavaScript & React.js engineering',
        'Verified Credential ID: UC-05a06313-585d-482f-87fc-e677889ca2a9',
      ],
      skills: ['JavaScript', 'React.js', '+15 Skills'],
    },
    {
      id: 'cert-microsoft',
      indexNumber: '04',
      category: 'certification',
      logo: 'microsoft',
      title: 'Career Essentials in Generative AI by Microsoft and LinkedIn',
      issuer: 'Microsoft',
      timeframe: 'Issued Oct 2026',
      credentialId: 'ec5925f553709e114325817d0270998',
      credentialUrl: 'https://www.linkedin.com/in/jay-shinde-473537409/details/certifications/',
      highlights: [
        'Generative AI fundamentals & applied Computer Ethics',
        'Credential ID: ec5925f553709e114325817d0270998',
      ],
      skills: ['Generative AI', 'Computer Ethics', '+6 Skills'],
    },
    {
      id: 'cert-aws',
      indexNumber: '05',
      category: 'certification',
      logo: 'aws',
      title: 'AWS Cloud Practitioner Essentials',
      issuer: 'Amazon Web Services (AWS)',
      timeframe: 'Issued Oct 2026',
      credentialUrl: 'https://www.linkedin.com/in/jay-shinde-473537409/details/certifications/',
      highlights: [
        'Core AWS cloud architecture, security & billing models',
        'Cloud Computing infrastructure fundamentals',
      ],
      skills: ['Cloud Computing', 'AWS', '+2 Skills'],
    },
    {
      id: 'cert-gcp',
      indexNumber: '06',
      category: 'certification',
      logo: 'google-cloud',
      title: 'Google Cloud Certified (19 Badges · 63 Skills)',
      issuer: 'Google Cloud',
      timeframe: 'Verified Profile',
      credentialUrl: 'https://www.linkedin.com/in/jay-shinde-473537409/',
      highlights: [
        '19 verified Google Cloud badges & 63 cloud skills',
        'Cloud Computing & software engineering track',
      ],
      skills: ['Google Cloud', '19 Badges', '63 Skills'],
    },
    {
      id: 'sim-deloitte',
      indexNumber: '07',
      category: 'simulation',
      logo: 'forage',
      title: 'Deloitte Australia – Data Analytics Job Simulation',
      issuer: 'Forage (Deloitte Australia)',
      timeframe: 'Issued Aug 2026',
      credentialId: '6a8727b35f6e96dc6342fba0',
      credentialUrl: 'https://www.linkedin.com/in/jay-shinde-473537409/details/certifications/',
      highlights: [
        'Completed Deloitte Australia Data Analytics job simulation',
        'Credential ID: 6a8727b35f6e96dc6342fba0',
      ],
      skills: ['Data Engineering', 'Analytics'],
    },
  ],
  projects: [
    {
      id: 'work-colorcal',
      indexNumber: '01',
      title: 'Building ColorCal Pro',
      role: 'Product & Engineering',
      year: '2026',
      summary: 'Active featured software build from Jay Shinde’s LinkedIn profile ("Building ColorCal Pro").',
      stack: ['Streamlit', 'Python', 'Active Build'],
      liveUrl: 'https://colorcal-pro-colorcal-triage.streamlit.app/',
    },
    {
      id: 'work-smart-helmet',
      indexNumber: '02',
      title: 'Building Smart Helmet – IoT Rider Safety System & Interactive 3D Digital Twin Simulation',
      role: 'IoT & 3D Digital Twin',
      year: '2026',
      summary: 'IoT rider safety hardware paired with a real-time interactive 3D digital twin simulation.',
      stack: ['IoT', '3D Digital Twin', 'Vercel'],
      liveUrl: 'https://smart-helmet-stimulation-7lmc.vercel.app/',
    },
  ],
};
