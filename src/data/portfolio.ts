export type Locale = "en" | "id";

export type ThemeBand = "paper" | "mint" | "paper-2" | "sage" | "pine";

interface LocalizedText {
  en: string;
  id: string;
}

interface NavItem {
  id: string;
  label: LocalizedText;
  index: string;
}

export interface TechBadgeItem {
  id: string;
  label: string;
  group: "core" | "tools";
}

interface TelemetryItem {
  prefix: string;
  code: string;
  tag: LocalizedText;
}

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  category: LocalizedText;
  period: LocalizedText;
  role: LocalizedText;
  caption: LocalizedText;
  summary: LocalizedText;
  highlights: {
    en: string[];
    id: string[];
  };
  techStack: string[];
  /** Replace null with real URLs once verified by Yazid. */
  links: {
    demoUrl: string | null;
    repoUrl: string | null;
    figmaUrl: string | null;
  };
  thumbnailPath: string;
  pendingNote: LocalizedText;
}

interface EducationItem {
  id: string;
  institution: string;
  program: LocalizedText;
  period: LocalizedText;
  location: string;
  summary: LocalizedText;
  focusAreas: {
    en: string[];
    id: string[];
  };
}

interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  year: string;
  /** TODO: Add official credential verification URL when ready. */
  verificationUrl: string | null;
}

interface ExperienceItem {
  id: string;
  company: string;
  role: LocalizedText;
  period: LocalizedText;
  isCurrent: boolean;
  projectTag: LocalizedText;
  badge?: string;
  bullets: {
    en: string[];
    id: string[];
  };
  footnote?: LocalizedText;
}

interface SocialProfile {
  id: string;
  label: string;
  url: string | null;
}

export const SITE_CONFIG = {
  baseUrl:
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : "https://yazidmaulana.dev"),
  title: "Yazid Maulana Rizky | Software Engineer",
  description:
    "Yazid Maulana Rizky, Software Engineer in Jakarta. Builds Laravel and React web apps, connected IoT tools, and interactive web interfaces.",
  locale: "en_US",
} as const;

export const NAV_ITEMS: NavItem[] = [
  { id: "home", label: { en: "Home", id: "Beranda" }, index: "01" },
  { id: "projects", label: { en: "Projects", id: "Proyek" }, index: "02" },
  {
    id: "experience",
    label: { en: "Experience", id: "Pengalaman" },
    index: "03",
  },
  { id: "education", label: { en: "Education", id: "Pendidikan" }, index: "04" },
  { id: "contact", label: { en: "Contact", id: "Kontak" }, index: "05" },
];

export const PROFILE = {
  name: "Yazid Maulana Rizky",
  shortMark: "YZ",
  role: {
    en: "Software Engineer",
    id: "Software Engineer",
  } satisfies LocalizedText,
  availability: {
    en: "Open to software engineering roles",
    id: "Terbuka untuk posisi Software Engineer",
  } satisfies LocalizedText,
  headline: {
    en: "Computer Science, Majoring in Network Technology · BINUS University",
    id: "Ilmu Komputer, Peminatan Teknologi Jaringan · Universitas BINUS",
  } satisfies LocalizedText,
  location: "Jakarta, Indonesia",
  summary: {
    en: "I build web apps with Laravel and React. During the day I work on live enterprise software at PT Nusantara Compnet Integrator; outside work I have shipped POS bookkeeping tools, an IoT study sensor, and an anime review site.",
    id: "Saya membangun aplikasi web dengan Laravel dan React. Sehari-hari saya menangani sistem enterprise aktif di PT Nusantara Compnet Integrator, dan di luar itu saya pernah membuat aplikasi kasir-akuntansi, sensor fokus belajar IoT, hingga situs ulasan anime.",
  } satisfies LocalizedText,
  proofStrip: [
    {
      title: { en: "Currently shipping", id: "Aktif di produksi" },
      desc: {
        en: "Full-stack intern maintaining live enterprise web systems at PT Nusantara Compnet Integrator.",
        id: "Magang full-stack yang ikut menjaga dan mengembangkan web enterprise di PT Nusantara Compnet Integrator.",
      },
    },
    {
      title: { en: "BINUS · Network Tech", id: "BINUS · Teknologi Jaringan" },
      desc: {
        en: "Computer Science undergraduate studying TCP/IP, routing, Linux, and network security (2023–Present).",
        id: "Mahasiswa Ilmu Komputer di Jakarta yang mendalami TCP/IP, routing, Linux, dan keamanan jaringan (2023–Sekarang).",
      },
    },
    {
      title: { en: "Six shipped builds", id: "Enam karya nyata" },
      desc: {
        en: "Danadyaksa POS, Dybro IoT, BangunDev, Jenius Figma, Bagi Dunia, and Anized.",
        id: "POS Danadyaksa, IoT Dybro, BangunDev, prototipe Jenius, Bagi Dunia, dan Anized.",
      },
    },
  ],
  primaryCta: {
    label: { en: "View projects", id: "Lihat proyek" } satisfies LocalizedText,
    href: "#projects",
  },
  secondaryCta: {
    label: { en: "Write to Yazid", id: "Kirim pesan" } satisfies LocalizedText,
    href: "#contact",
  },
} as const;

export const TECH_STACK_CORE: TechBadgeItem[] = [
  { id: "react", label: "React.js", group: "core" },
  { id: "nextjs", label: "Next.js", group: "core" },
  { id: "typescript", label: "TypeScript", group: "core" },
  { id: "laravel", label: "Laravel", group: "core" },
  { id: "php", label: "PHP", group: "core" },
  { id: "nodejs", label: "Node.js", group: "core" },
  { id: "python", label: "Python", group: "core" },
  { id: "c", label: "C", group: "core" },
  { id: "mysql", label: "MySQL", group: "core" },
  { id: "linux", label: "Linux", group: "core" },
];

export const TECH_STACK_TOOLS: TechBadgeItem[] = [
  { id: "vscode", label: "VS Code", group: "tools" },
  { id: "dbeaver", label: "DBeaver", group: "tools" },
  { id: "github", label: "GitHub", group: "tools" },
  { id: "postman", label: "Postman", group: "tools" },
  { id: "figma", label: "Figma", group: "tools" },
  { id: "tailwind", label: "Tailwind CSS", group: "tools" },
  { id: "restapi", label: "REST APIs", group: "tools" },
  { id: "iot", label: "IoT Telemetry", group: "tools" },
];

export const MANIFESTO_COPY: LocalizedText = {
  en: "Studying Network Technology changed how I write software. When something breaks on screen, I rarely stop at the UI. I trace the request down to the API, check the database query, and fix what actually caused it so the same bug does not come back.",
  id: "Kuliah Teknologi Jaringan mengubah cara saya menulis kode. Saat ada yang bermasalah di layar, saya jarang berhenti di tampilannya saja. Saya telusuri alurnya sampai ke API dan query database, lalu bereskan akar masalahnya supaya bug yang sama tidak muncul lagi.",
};

export const PROJECTS: ProjectItem[] = [
  {
    id: "danadyaksa",
    index: "01",
    title: "Danadyaksa",
    category: {
      en: "Web / Business Application",
      id: "Web / Aplikasi Bisnis",
    },
    period: { en: "MSME Finance", id: "Keuangan UMKM" },
    role: {
      en: "POS & General Ledger System",
      id: "Sistem POS & Buku Besar",
    },
    caption: {
      en: "A cashier POS that writes every sale straight into the General Ledger, so shop owners do not have to re-type numbers at night.",
      id: "Aplikasi kasir POS yang langsung mencatat setiap penjualan ke Buku Besar, jadi pemilik usaha tidak perlu rekap ulang malam hari.",
    },
    summary: {
      en: "Small shops often record sales at the counter during the day and copy the same receipts into an accounting book after closing. I built Danadyaksa to connect Point of Sale transactions directly to the General Ledger in one workflow.",
      id: "Banyak UMKM mencatat penjualan di kasir seharian, lalu harus menyalin ulang nota yang sama ke buku pembukuan setelah toko tutup. Saya membangun Danadyaksa agar transaksi kasir (POS) langsung masuk ke Buku Besar dalam satu alur.",
    },
    highlights: {
      en: [
        "Posts each Point of Sale transaction directly into General Ledger entries.",
        "Follows the daily checkout and closing habits of small and medium shops.",
      ],
      id: [
        "Setiap transaksi kasir langsung membentuk entri akuntansi di Buku Besar.",
        "Alurnya mengikuti kebiasaan operasional kasir dan tutup buku harian UMKM.",
      ],
    },
    techStack: ["POS + General Ledger", "Web Application", "Accounting Flow"],
    links: {
      demoUrl: "https://danadyaksa-drab.vercel.app/login",
      repoUrl: null,
      figmaUrl: null,
    },
    thumbnailPath: "/projects/danadyaksa.webp",
    pendingNote: {
      en: "The live link opens the Danadyaksa sign-in page. Write to me if you want the repository link or a quick walkthrough.",
      id: "Tautan langsungnya membuka halaman masuk Danadyaksa. Hubungi saya kalau ingin melihat repositori atau penjelasan alurnya.",
    },
  },
  {
    id: "dybro",
    index: "02",
    title: "Dybro",
    category: {
      en: "IoT & Mobile Application",
      id: "IoT & Aplikasi Mobile",
    },
    period: { en: "Hardware + App", id: "Perangkat + Aplikasi" },
    role: {
      en: "Connected Focus Monitoring System",
      id: "Sistem Pemantau Fokus Terhubung",
    },
    caption: {
      en: "A desk sensor connected to a companion phone app that tracks how well a student stays focused while studying.",
      id: "Sensor meja yang terhubung ke aplikasi ponsel untuk membantu memantau fokus anak saat sedang belajar.",
    },
    summary: {
      en: "Dybro pairs embedded sensor hardware with a mobile app so parents and students can see when attention drifts during study sessions. Raw readings from the device show up as plain, easy-to-read focus updates on the phone.",
      id: "Dybro memasangkan perangkat sensor tertanam dengan aplikasi mobile agar orang tua dan pelajar bisa melihat kapan fokus mulai buyar saat belajar. Data mentah dari sensor diolah menjadi tampilan kondisi fokus yang mudah dibaca di ponsel.",
    },
    highlights: {
      en: [
        "Sends live readings from embedded sensor hardware to a companion mobile app.",
        "Turns raw sensor telemetry into simple focus views parents and students can read at a glance.",
      ],
      id: [
        "Mengirim data langsung dari perangkat sensor tertanam ke aplikasi mobile pendamping.",
        "Mengubah bacaan sensor mentah menjadi tampilan kondisi fokus yang cepat dipahami.",
      ],
    },
    techStack: ["IoT System", "Mobile Application", "Sensor Telemetry"],
    links: {
      demoUrl: null,
      repoUrl: null,
      figmaUrl: null,
    },
    thumbnailPath: "/projects/dybro.svg",
    pendingNote: {
      en: "Hardware specs, demo video, and repo link are not up yet. Ask about this project if you would like to see them.",
      id: "Rincian perangkat keras, video demo, dan tautan repositori belum diunggah. Tanyakan proyek ini jika ingin melihat detailnya.",
    },
  },
  {
    id: "bangundev",
    index: "03",
    title: "BangunDev",
    category: { en: "Web Application", id: "Aplikasi Web" },
    period: { en: "04/2025", id: "04/2025" },
    role: {
      en: "Frontend Developer (Academic Project)",
      id: "Frontend Developer (Proyek Akademik)",
    },
    caption: {
      en: "Responsive React.js web app where I turned UI/UX specs into reusable components wired to backend REST APIs.",
      id: "Aplikasi web React.js responsif tempat saya menerjemahkan desain UI/UX menjadi komponen yang terhubung ke REST API.",
    },
    summary: {
      en: "For this academic project, I took static UI/UX designs and built them out as reusable React.js components. Every screen reads live data from backend API endpoints and reflows cleanly across phone and desktop viewports.",
      id: "Di proyek akademik ini, saya mengubah desain UI/UX statis menjadi komponen React.js yang bisa dipakai ulang. Tiap halaman menarik data langsung dari endpoint REST API dan tampil rapi di layar ponsel maupun desktop.",
    },
    highlights: {
      en: [
        "Built responsive layouts and reusable functional components in React.js.",
        "Connected frontend state to backend REST API endpoints for live data.",
        "Matched the spacing, typography, and interactive states of the original UI/UX handoff.",
      ],
      id: [
        "Membangun tampilan responsif dan komponen fungsional React.js yang dapat dipakai ulang.",
        "Menghubungkan state frontend ke endpoint REST API backend untuk menampilkan data terbaru.",
        "Menjaga jarak, tipografi, dan interaksi tetap sesuai dengan spesifikasi desain UI/UX.",
      ],
    },
    techStack: ["React.js", "API Integration", "Responsive UI"],
    links: {
      demoUrl: null,
      repoUrl: null,
      figmaUrl: null,
    },
    thumbnailPath: "/projects/bangundev.svg",
    pendingNote: {
      en: "Live URL, repository, and screenshots are not public yet. Reach out via Ask about this project for a walkthrough.",
      id: "Tautan demo, repositori, dan tangkapan layar belum dipublikasikan. Klik Tanyakan proyek ini jika ingin melihat penjelasannya.",
    },
  },
  {
    id: "jenius",
    index: "04",
    title: "Jenius",
    category: {
      en: "UI/UX Prototype (Figma)",
      id: "Prototipe UI/UX (Figma)",
    },
    period: { en: "2024", id: "2024" },
    role: {
      en: "UI/UX Designer (Academic Project)",
      id: "UI/UX Designer (Proyek Akademik)",
    },
    caption: {
      en: "Full Figma prototype for an online course platform covering sign-up, lesson pages, and student reviews.",
      id: "Prototipe Figma lengkap untuk platform kursus daring yang mencakup halaman daftar, ruang belajar, dan ulasan siswa.",
    },
    summary: {
      en: "I designed the learner flow for Jenius in Figma before any code was written. I started with user flows and low-fidelity wireframes, then worked them up into high-fidelity screens for Sign Up, Learning, and Testimony pages.",
      id: "Saya merancang alur belajar Jenius di Figma sejak tahap paling awal. Dimulai dari pemetaan alur pengguna dan wireframe kasar, lalu dilanjutkan ke layar high-fidelity untuk halaman Pendaftaran, Belajar, dan Testimoni.",
    },
    highlights: {
      en: [
        "Mapped the learner journey with user flows and wireframes before styling.",
        "Designed high-fidelity Figma screens for the Sign Up, Learning, and Testimony pages.",
      ],
      id: [
        "Memetakan alur pembelajar lewat user flow dan wireframe sebelum masuk tahap visual.",
        "Merancang layar Figma high-fidelity untuk halaman Pendaftaran, Belajar, dan Testimoni.",
      ],
    },
    techStack: ["Figma", "Wireframing", "User Flow", "High-Fidelity UI"],
    links: {
      demoUrl: null,
      repoUrl: null,
      figmaUrl: null,
    },
    thumbnailPath: "/projects/jenius.svg",
    pendingNote: {
      en: "Public Figma link and screen captures are not uploaded yet. Use Ask about this project if you want access.",
      id: "Tautan publik Figma dan tangkapan layar belum diunggah. Klik Tanyakan proyek ini kalau ingin mengaksesnya.",
    },
  },
  {
    id: "bagidunia",
    index: "05",
    title: "Bagi Dunia",
    category: {
      en: "Company Profile Website",
      id: "Website Company Profile",
    },
    period: { en: "Foundation Web", id: "Web Yayasan" },
    role: {
      en: "Company Profile & Digital Presence",
      id: "Company Profile & Kehadiran Digital",
    },
    caption: {
      en: "Official profile website for Bagi Dunia Foundation, gathering its mission, active programs, and partner contact in one spot.",
      id: "Situs profil resmi Bagi Dunia Foundation yang merangkum misi, program berjalan, dan kontak kemitraan di satu tempat.",
    },
    summary: {
      en: "I built the public company profile site for Bagi Dunia Foundation so visitors, volunteers, and institutional partners can understand the foundation's work, browse active programs, and get in touch without hunting for links.",
      id: "Saya membangun situs company profile resmi untuk Bagi Dunia Foundation agar publik, relawan, dan calon mitra bisa langsung memahami profil yayasan, melihat program yang sedang jalan, lalu menghubungi tim dengan mudah.",
    },
    highlights: {
      en: [
        "Grouped the foundation's mission, current programs, and partnership details into clear pages.",
        "Kept the layout comfortable to read on phones and desktops, with direct contact paths for partners.",
      ],
      id: [
        "Merapikan informasi misi yayasan, program aktif, dan jalur kemitraan agar mudah ditelusuri.",
        "Menjaga tampilan tetap nyaman dibaca di ponsel maupun desktop dengan akses kontak langsung bagi mitra.",
      ],
    },
    techStack: ["Company Profile", "Responsive Web", "Brand & Content"],
    links: {
      demoUrl: null,
      repoUrl: null,
      figmaUrl: null,
    },
    thumbnailPath: "/projects/bagidunia.svg",
    pendingNote: {
      en: "Live URL, repo link, and screenshots are not posted yet. Ask about this project if you would like more details.",
      id: "Tautan situs langsung, repositori, dan tangkapan layar belum dipasang. Klik Tanyakan proyek ini untuk info lebih lanjut.",
    },
  },
  {
    id: "anized",
    index: "06",
    title: "Anized",
    category: {
      en: "Social / Community Web App",
      id: "Aplikasi Web Komunitas",
    },
    period: { en: "Anime Platform", id: "Platform Anime" },
    role: {
      en: "Letterboxd-Style Anime Review Platform",
      id: "Platform Ulasan Anime ala Letterboxd",
    },
    caption: {
      en: "A Letterboxd-style web app where anime fans log what they watch, write reviews, and talk with other members.",
      id: "Aplikasi web ala Letterboxd tempat penonton anime mencatat tontonan, menulis ulasan, dan ngobrol dengan sesama penggemar.",
    },
    summary: {
      en: "Anized is a community web app modeled after Letterboxd, built for people who love anime. Members keep a personal watch diary, rate shows, curate watchlists, write reviews, and discuss episodes with other fans.",
      id: "Anized adalah aplikasi web komunitas bergaya Letterboxd untuk penggemar anime. Penggunanya bisa menyimpan catatan tontonan pribadi, memberi rating, menyusun watchlist, menulis ulasan, dan berdiskusi episode bareng anggota lain.",
    },
    highlights: {
      en: [
        "Lets users log watched anime, leave star ratings, build watchlists, and write reviews.",
        "Includes community feeds and discussions so members can trade recommendations.",
      ],
      id: [
        "Memungkinkan pengguna mencatat tontonan, memberi rating bintang, membuat watchlist, dan menulis ulasan.",
        "Menyediakan linimasa dan ruang diskusi komunitas untuk saling bertukar rekomendasi.",
      ],
    },
    techStack: ["Web Application", "Reviews & Ratings", "Community Feed"],
    links: {
      demoUrl: "https://anized-khaki.vercel.app/",
      repoUrl: null,
      figmaUrl: null,
    },
    thumbnailPath: "/projects/anized.webp",
    pendingNote: {
      en: "The live web app is open to browse directly. Write to me if you would like to inspect the repository.",
      id: "Aplikasi webnya bisa langsung dibuka dan dicoba. Hubungi saya kalau ingin melihat repositorinya.",
    },
  },
];

export const EDUCATION: EducationItem[] = [
  {
    id: "binus-university",
    institution: "BINUS University",
    program: {
      en: "Computer Science, Majoring in Network Technology",
      id: "Ilmu Komputer, Peminatan Teknologi Jaringan",
    },
    period: { en: "2023 – Present", id: "2023 – Sekarang" },
    location: "Jakarta, Indonesia",
    summary: {
      en: "Computer Science undergraduate focusing on Network Technology. Coursework pairs software engineering with routing, Linux administration, network security, and connected applications.",
      id: "Program sarjana Ilmu Komputer dengan peminatan Teknologi Jaringan. Materinya memadukan rekayasa perangkat lunak dengan routing jaringan, administrasi Linux, keamanan jaringan, dan aplikasi terhubung.",
    },
    focusAreas: {
      en: [
        "Computer Networks & TCP/IP",
        "Routing & Switching",
        "Network Security",
        "Linux & Systems Administration",
        "Distributed & IoT Connectivity",
      ],
      id: [
        "Jaringan Komputer & TCP/IP",
        "Routing & Switching",
        "Keamanan Jaringan",
        "Administrasi Sistem & Linux",
        "Konektivitas Terdistribusi & IoT",
      ],
    },
  },
  {
    id: "smks-telkom-jakarta",
    institution: "SMKS Telkom Jakarta",
    program: {
      en: "Software Engineering (Rekayasa Perangkat Lunak / RPL)",
      id: "Rekayasa Perangkat Lunak (RPL)",
    },
    period: { en: "2020 – 2023", id: "2020 – 2023" },
    location: "Jakarta, Indonesia",
    summary: {
      en: "Three years of vocational Software Engineering (RPL) focused on PHP and JavaScript web projects, MySQL databases, and an industry internship at PT Finnet Indonesia.",
      id: "Tiga tahun sekolah kejuruan Rekayasa Perangkat Lunak (RPL) yang banyak berkutat dengan web PHP dan JavaScript, database MySQL, serta magang industri di PT Finnet Indonesia.",
    },
    focusAreas: {
      en: [
        "Web Development (PHP & JS)",
        "Relational Databases (MySQL)",
        "Object-Oriented Programming",
        "Software Testing",
      ],
      id: [
        "Pengembangan Web (PHP & JS)",
        "Basis Data Relasional (MySQL)",
        "Pemrograman Berorientasi Objek",
        "Pengujian Perangkat Lunak",
      ],
    },
  },
];

export const CERTIFICATES: CertificateItem[] = [
  {
    id: "azure-ai-essentials",
    title: "Microsoft Azure AI Essentials Professional Certificate",
    issuer: "Microsoft & LinkedIn",
    year: "2025",
    verificationUrl: null,
  },
  {
    id: "bnsp-jwd",
    title: "Junior Web Developer",
    issuer: "Badan Nasional Sertifikasi Profesi (BNSP)",
    year: "2023",
    verificationUrl: null,
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    id: "nusantara-compnet",
    company: "PT Nusantara Compnet Integrator",
    role: {
      en: "Fullstack Developer (Intern)",
      id: "Fullstack Developer (Magang)",
    },
    period: { en: "02/2026 – Present", id: "02/2026 – Sekarang" },
    isCurrent: true,
    projectTag: {
      en: "Enterprise Web Platform",
      id: "Platform Web Enterprise",
    },
    bullets: {
      en: [
        "Build new features and keep an enterprise web platform running in daily production.",
        "Track down and fix live bugs when users report broken flows or slow screens.",
        "Turn business and user requests into updates across both frontend and backend code.",
        "Handle data setup, configuration, and cross-team troubleshooting to clear blockers quickly.",
      ],
      id: [
        "Mengembangkan fitur baru sekaligus merawat platform web enterprise yang dipakai harian di produksi.",
        "Melacak dan membereskan bug produksi saat pengguna menemukan alur error atau layar melambat.",
        "Menerjemahkan permintaan bisnis dan pengguna menjadi pembaruan di sisi frontend maupun backend.",
        "Menangani konfigurasi data, penyiapan sistem, dan koordinasi lintas tim agar kendala cepat selesai.",
      ],
    },
    footnote: {
      en: "Production enterprise web platform maintenance and feature delivery",
      id: "Pemeliharaan dan pengembangan fitur platform web enterprise produksi",
    },
  },
  {
    id: "bagi-dunia",
    company: "Bagi Dunia Foundation",
    role: {
      en: "Vice Chairperson of Marketing Communications",
      id: "Wakil Ketua Komunikasi Pemasaran",
    },
    period: { en: "2025 – Present", id: "2025 – Sekarang" },
    isCurrent: true,
    projectTag: {
      en: "Web & Social Media Marketing",
      id: "Pemasaran Web & Media Sosial",
    },
    bullets: {
      en: [
        "Guide marketing communications planning and weekly execution for foundation programs.",
        "Run social media campaigns and web content so updates actually reach the public.",
        "Coordinate with other divisions so public posts match what each program is doing.",
      ],
      id: [
        "Mengarahkan rencana dan eksekusi mingguan komunikasi pemasaran untuk program yayasan.",
        "Mengelola kampanye media sosial dan konten web agar kabar kegiatan yayasan sampai ke publik.",
        "Berkoordinasi dengan divisi lain supaya pesan yang dipublikasikan sesuai dengan kegiatan di lapangan.",
      ],
    },
  },
  {
    id: "finnet-indonesia",
    company: "PT Finnet Indonesia",
    role: {
      en: "Service Operation & Assurance (Intern)",
      id: "Service Operation & Assurance (Magang)",
    },
    period: { en: "02/2022 – 05/2022", id: "02/2022 – 05/2022" },
    isCurrent: false,
    projectTag: {
      en: "Laravel (PHP) Backend",
      id: "Backend Laravel (PHP)",
    },
    badge: "Laravel",
    bullets: {
      en: [
        "Assisted backend development in Laravel (PHP) for internal service workflows.",
        "Helped wire API endpoints and connect services across internal systems.",
        "Worked alongside senior engineers on debugging, testing, and issue triage.",
      ],
      id: [
        "Membantu pengembangan backend memakai Laravel (PHP) untuk alur layanan internal.",
        "Ikut menyambungkan endpoint API dan integrasi antarlayanan internal.",
        "Terlibat langsung dalam debugging, pengujian, dan penelusuran kendala bersama tim pengembang.",
      ],
    },
  },
];

export const TELEMETRY_ITEMS: TelemetryItem[] = [
  {
    prefix: "sys",
    code: "Fullstack · Web",
    tag: { en: "active", id: "aktif" },
  },
  {
    prefix: "api",
    code: "Laravel · MySQL",
    tag: { en: "verified", id: "teruji" },
  },
  {
    prefix: "ui",
    code: "React · Next.js",
    tag: { en: "shipping", id: "rilis" },
  },
  {
    prefix: "iot",
    code: "Dybro · Telemetry",
    tag: { en: "connected", id: "terhubung" },
  },
];

/**
 * Privacy rule: Personal phone number is intentionally omitted from public HTML.
 */
export const CONTACT = {
  email: "yazid.mauln@gmail.com",
  heading: {
    en: "Let's talk about what you're building.",
    id: "Ceritakan apa yang sedang Anda bangun.",
  } satisfies LocalizedText,
  subheading: {
    en: "I am open to software engineering internships, full-stack or frontend roles, and web or IoT collaborations. Emails go straight to my inbox in Jakarta.",
    id: "Saya terbuka untuk magang Software Engineering, posisi full-stack atau frontend, serta kolaborasi web maupun IoT. Pesan Anda langsung masuk ke email saya di Jakarta.",
  } satisfies LocalizedText,
  profiles: [
    {
      id: "linkedin",
      label: "LinkedIn",
      url: "https://www.linkedin.com/in/yazid-maulana-rizky/",
    },
    {
      id: "github",
      label: "GitHub",
      url: "https://github.com/yazid-mauln",
    },
  ] satisfies SocialProfile[],
} as const;
