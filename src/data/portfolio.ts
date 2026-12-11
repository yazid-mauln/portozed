export interface NavItem {
  id: string;
  label: string;
  index: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  period: string;
  role: string;
  summary: string;
  highlights: string[];
  techStack: string[];
  featured: boolean;
  /** Replace null with real URLs once verified by Yazid. */
  links: {
    demoUrl: string | null;
    repoUrl: string | null;
    figmaUrl: string | null;
  };
  /** Optional relative path inside /public/images/ (WebP/AVIF, < 150 KB). */
  thumbnailPath: string | null;
  pendingNote?: string;
}

export interface EducationItem {
  id: string;
  institution: string;
  program: string;
  period: string;
  location: string;
}

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  year: string;
  /** TODO: Add official credential verification URL when ready. */
  verificationUrl: string | null;
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  period: string;
  projectTag?: string;
  bullets: string[];
}

export interface SocialProfile {
  id: string;
  label: string;
  /** TODO: Replace null with full profile URL before production launch. */
  url: string | null;
  placeholderLabel: string;
}

export const SITE_CONFIG = {
  /** TODO: Update NEXT_PUBLIC_SITE_URL in deployment environment variables. */
  baseUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://yazidmaulana.dev",
  title: "Yazid Maulana Rizky | Software Engineer",
  description:
    "Portfolio of Yazid Maulana Rizky, Software Engineer and Computer Science (Network Technologies) student at BINUS University.",
  locale: "en_US",
} as const;

export const NAV_ITEMS: NavItem[] = [
  { id: "home", label: "Home", index: "01" },
  { id: "projects", label: "Projects", index: "02" },
  { id: "education", label: "Education", index: "03" },
  { id: "experience", label: "Experience", index: "04" },
  { id: "contact", label: "Contact", index: "05" },
];

export const PROFILE = {
  name: "Yazid Maulana Rizky",
  shortMark: "YMR",
  role: "Software Engineer",
  headline:
    "Software Engineer | Computer Science (Network Technologies), BINUS University",
  location: "Jakarta, Indonesia",
  summary:
    "Software Engineer with hands-on experience in full-stack and React.js frontend development, Laravel/PHP backends, API integration, bug fixing, and system configuration across academic projects, products, and industry internships. Focused on building reliable, structured, and maintainable software.",
  skills: [
    "PHP (Laravel)",
    "React.js",
    "Node.js",
    "Python",
    "C",
    "SQL (MySQL)",
    "Linux",
  ],
  tools: [
    "VS Code",
    "DBeaver",
    "GitHub Desktop",
    "MySQL",
    "Postman",
    "Figma",
  ],
  primaryCta: {
    label: "View Projects",
    href: "#projects",
  },
  secondaryCta: {
    label: "Contact Yazid",
    href: "#contact",
  },
} as const;

export const PROJECTS: ProjectItem[] = [
  {
    id: "danadyaksa",
    title: "Danadyaksa",
    category: "Web / Business Application",
    period: "Year pending",
    role: "POS & General Ledger System",
    summary:
      "Business application built to simplify financial management for MSMEs by integrating Point of Sale (POS) transactions directly with a General Ledger (GL) workflow.",
    highlights: [
      "Unified Point of Sale (POS) transaction recording with General Ledger (GL) accounting entries.",
      "Designed around daily operational bookkeeping workflows for small and medium businesses.",
    ],
    techStack: ["POS + General Ledger", "Web Application"],
    featured: true,
    links: {
      // TODO: Add verified live demo and repository URLs for Danadyaksa.
      demoUrl: null,
      repoUrl: null,
      figmaUrl: null,
    },
    thumbnailPath: null,
    pendingNote: "Year, specific role, tech stack tags, screenshot, and links pending confirmation.",
  },
  {
    id: "dybro",
    title: "Dybro",
    category: "IoT & Mobile Application",
    period: "Year pending",
    role: "Connected Focus Monitoring System",
    summary:
      "IoT system paired with a mobile application to monitor children's focus levels during study sessions and surface actionable attention data.",
    highlights: [
      "Hardware-to-mobile IoT integration for tracking focus states while studying.",
      "Bridges embedded sensor telemetry with a mobile companion experience.",
    ],
    techStack: ["IoT System", "Mobile Application"],
    featured: true,
    links: {
      // TODO: Add verified demo, video, or repository URLs for Dybro.
      demoUrl: null,
      repoUrl: null,
      figmaUrl: null,
    },
    thumbnailPath: null,
    pendingNote: "Year, hardware/mobile stack details, screenshot, and links pending confirmation.",
  },
  {
    id: "bangundev",
    title: "BangunDev",
    category: "Web Application",
    period: "04/2025",
    role: "Frontend Developer (Academic Project)",
    summary:
      "Responsive web interface built with React.js. Translated UI/UX specifications into reusable functional components and connected the frontend to backend APIs for dynamic data rendering.",
    highlights: [
      "Implemented responsive layouts and interactive UI components in React.js.",
      "Translated UI/UX design specs faithfully into production-ready frontend code.",
      "Integrated frontend state with backend API endpoints to display dynamic data.",
    ],
    techStack: ["React.js", "API Integration", "Responsive UI"],
    featured: false,
    links: {
      // TODO: Add BangunDev demo or GitHub repository URL.
      demoUrl: null,
      repoUrl: null,
      figmaUrl: null,
    },
    thumbnailPath: null,
    pendingNote: "Live demo, repository link, and screenshot pending upload.",
  },
  {
    id: "jenius",
    title: "Jenius",
    category: "UI/UX Prototype (Figma)",
    period: "2024",
    role: "UI/UX Designer (Academic Project)",
    summary:
      "Complete UI/UX prototype for an online learning platform designed in Figma, covering wireframes, user flows, and high-fidelity screens across the Learning Page, Testimony Page, and Sign Up journey.",
    highlights: [
      "Mapped end-to-end user flows and structural wireframes for online learners.",
      "Crafted high-fidelity interface designs for the Learning Page, Testimony Page, and Sign Up flow.",
    ],
    techStack: ["Figma", "Wireframing", "User Flow", "High-Fidelity UI"],
    featured: false,
    links: {
      // TODO: Add public Figma prototype link for Jenius.
      demoUrl: null,
      repoUrl: null,
      figmaUrl: null,
    },
    thumbnailPath: null,
    pendingNote: "Public Figma prototype link and preview screenshot pending upload.",
  },
];

export const EDUCATION: EducationItem[] = [
  {
    id: "binus-university",
    institution: "BINUS University",
    program: "Computer Science, Majoring in Network Technologies",
    period: "2023 - Present",
    location: "Jakarta, Indonesia",
  },
  {
    id: "smks-telkom-jakarta",
    institution: "SMKS Telkom Jakarta",
    program: "Software Engineering (Rekayasa Perangkat Lunak / RPL)",
    period: "2020 - 2023",
    location: "Jakarta, Indonesia",
  },
];

export const CERTIFICATES: CertificateItem[] = [
  {
    id: "azure-ai-essentials",
    title: "Microsoft Azure AI Essentials Professional Certificate",
    issuer: "Microsoft & LinkedIn",
    year: "2025",
    // TODO: Add official LinkedIn/Microsoft credential verification URL.
    verificationUrl: null,
  },
  {
    id: "bnsp-jwd",
    title: "Junior Web Developer",
    issuer: "Badan Nasional Sertifikasi Profesi (BNSP)",
    year: "2023",
    // TODO: Add BNSP credential verification link or certificate preview asset.
    verificationUrl: null,
  },
];

/** Ordered chronologically from newest to oldest per PRD v1.4. */
export const EXPERIENCE: ExperienceItem[] = [
  {
    id: "nusantara-compnet",
    company: "PT Nusantara Compnet Integrator",
    role: "Fullstack Developer (Intern)",
    period: "02/2026 - Present",
    projectTag: "E-SKA (Ministry of Trade / Kemendag)",
    bullets: [
      "Contributed to the development and maintenance of the E-SKA (Ministry of Trade) system.",
      "Handled bug fixing and troubleshooting to sustain system stability and performance.",
      "Implemented new feature requests based on user and business requirements.",
      "Performed data configuration, system setup, and cross-team collaboration for timely issue resolution.",
    ],
  },
  {
    id: "bagi-dunia",
    company: "Bagi Dunia Foundation",
    role: "Vice Chairperson of Marketing Communications",
    period: "2025 - Present",
    projectTag: "Web & Social Media Marketing",
    bullets: [
      "Oversaw marketing communications strategy and execution for the foundation's initiatives.",
      "Managed social media campaigns and content creation to enhance public engagement.",
      "Collaborated with cross-functional teams to align marketing efforts with organizational goals.",
    ],
  },
  {
    id: "finnet-indonesia",
    company: "PT Finnet Indonesia",
    role: "Service Operation & Assurance (Intern)",
    period: "02/2022 - 05/2022",
    projectTag: "Laravel (PHP) Backend",
    bullets: [
      "Assisted backend development using the Laravel (PHP) framework.",
      "Participated in API implementation and system integration tasks.",
      "Carried out debugging, testing, and collaborative troubleshooting with the development team.",
    ],
  },
];

/**
 * Privacy rule (PRD v1.4): Personal phone number is intentionally omitted from
 * public HTML to avoid spam and scraping. Include phone details only inside
 * a private PDF resume if desired.
 */
export const CONTACT = {
  email: "yazid.mauln@gmail.com",
  heading: "Open for Software Engineering roles and technical collaboration.",
  subheading:
    "Reach out directly by email for internship, full-stack, or frontend engineering opportunities.",
  profiles: [
    {
      id: "linkedin",
      label: "LinkedIn",
      url: "https://www.linkedin.com/in/yazid-maulana-rizky/",
      placeholderLabel: "LinkedIn URL pending",
    },
    {
      id: "github",
      label: "GitHub",
      url: "https://github.com/yazid-mauln",
      placeholderLabel: "https://github.com/yazid-mauln",
    },
  ] satisfies SocialProfile[],
} as const;
