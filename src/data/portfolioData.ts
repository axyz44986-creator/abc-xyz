export interface ProjectItem {
  id: string;
  title: string;
  category: 'UI Design' | 'UX & Mobile' | 'Design Systems';
  client: string;
  year: string;
  timeline: string;
  role: string;
  summary: string;
  challenge: string;
  solution: string;
  metrics: { label: string; value: string }[];
  deliverables: string[];
  mockupType: 'bitx' | 'veloce' | 'lumia' | 'aurelia' | 'custom';
  customImageUrl?: string;
  featured?: boolean;
}

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  deliverables: string[];
  typicalTimeline: string;
  startingRate: string;
}

export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  role: string;
  company: string;
  outcome: string;
  initials: string;
}

export interface BlogArticle {
  id: string;
  title: string;
  category: string;
  date: string;
  readTime: string;
  image: string;
  excerpt: string;
  content: string[];
}

export interface StatItem {
  value: number;
  suffix: string;
  label: string;
}

export interface ResumeExperienceItem {
  period: string;
  role: string;
  company: string;
  highlights: string[];
}

export interface ResumeData {
  fullName: string;
  role: string;
  location: string;
  email: string;
  website: string;
  summary: string;
  experience: ResumeExperienceItem[];
  skills: string[];
  awards: string[];
}

export interface BrandConfig {
  name: string;
  logoImageUrl: string;
  accentColor: string;
  ctaLabel: string;
  navLabels: {
    home: string;
    about: string;
    services: string;
    project: string;
    blog: string;
    contact: string;
  };
}

export interface HeroConfig {
  line1: string;
  line2: string;
  hollowWord: string;
  portraitUrl: string;
  useChromaCutout: boolean;
  scrollBadgeText: string;
}

export interface AboutConfig {
  eyebrow: string;
  heading: string;
  bio: string;
  portraitUrl: string;
  useChromaCutout: boolean;
  stats: StatItem[];
}

export interface ContactConfig {
  eyebrow: string;
  heading: string;
  description: string;
  email: string;
  location: string;
  responseNote: string;
  copyright: string;
}

export interface SiteContent {
  brand: BrandConfig;
  hero: HeroConfig;
  about: AboutConfig;
  projectsSection: {
    heading: string;
    items: ProjectItem[];
  };
  servicesSection: {
    eyebrow: string;
    heading: string;
    description: string;
    ctaLabel: string;
    items: ServiceItem[];
  };
  testimonialsSection: {
    eyebrow: string;
    heading: string;
    items: TestimonialItem[];
  };
  blogSection: {
    eyebrow: string;
    heading: string;
    description: string;
    items: BlogArticle[];
  };
  resume: ResumeData;
  contact: ContactConfig;
}

export interface InquiryRecord {
  id: string;
  name: string;
  email: string;
  service: string;
  budget: string;
  message: string;
  submittedAt: string;
}

export const PORTFOLIO_ASSETS = {
  heroPortrait: '/src/assets/images/hero_anthony_portrait_1797490253541.jpg',
  aboutPortrait: '/src/assets/images/about_anthony_portrait_1797490254865.jpg',
  blogDesignSystems: '/src/assets/images/blog_design_systems_1797490257223.jpg',
  blogCryptoUx: '/src/assets/images/blog_crypto_ux_1797490256065.jpg',
  blogMicroInteractions: '/src/assets/images/blog_micro_interactions_1797490259450.jpg',
};

export const ABOUT_STATS: StatItem[] = [
  { value: 10, suffix: '+', label: 'Years Experience' },
  { value: 64, suffix: '+', label: 'Completed Project' },
  { value: 151, suffix: '+', label: 'Happy Client' },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'bitx-crypto-dashboard',
    title: 'Bitx - Crypto Dashboard Design',
    category: 'UI Design',
    client: 'Bitx Exchange Ltd.',
    year: '2026',
    timeline: '8 Weeks',
    role: 'Lead UI/UX Designer',
    summary:
      'Crafting a high-clarity digital asset workspace that unifies live market analytics, instant BTC order execution, and multi-coin portfolio intelligence into one calm interface.',
    challenge:
      'Active retail and pro traders were overwhelmed by cluttered multi-pane trading terminals with competing alerts, slow chart inspection, and high order-entry abandonment on desktop and tablet.',
    solution:
      'Redesigned the core dashboard around progressive visual hierarchy—anchoring live Bitcoin activity on a breathable light canvas while isolating the high-intent Buy/Sell ticket in a high-contrast dark module.',
    metrics: [
      { label: 'Order Completion Speed', value: '+42%' },
      { label: 'Daily Active Retention', value: '+31%' },
      { label: 'Onboarding Drop-off', value: '-54%' },
    ],
    deliverables: [
      'Product Architecture',
      'Interactive Figma Prototype',
      'Data Visualization System',
      'Responsive Web UI Kit',
    ],
    mockupType: 'bitx',
    customImageUrl: '',
    featured: true,
  },
  {
    id: 'veloce-ev-companion',
    title: 'Veloce - Smart EV Cockpit & App',
    category: 'UX & Mobile',
    client: 'Veloce Mobility Group',
    year: '2025',
    timeline: '10 Weeks',
    role: 'Principal Product Designer',
    summary:
      'Designing a glanceable electric vehicle companion experience covering real-time range forecasting, one-tap climate scheduling, and intelligent supercharger route planning.',
    challenge:
      'Drivers struggled with fragmented charging apps and inaccurate range anxiety estimates during long-distance highway travel across changing elevation and weather conditions.',
    solution:
      'Created a unified telemetry dashboard with zero-clutter numeric legibility, predictive stop recommendations, and tactile remote cabin controls engineered for single-thumb mobile operation.',
    metrics: [
      { label: 'App Store Rating', value: '4.9 / 5' },
      { label: 'Route Planner Adoption', value: '88%' },
      { label: 'Support Tickets', value: '-37%' },
    ],
    deliverables: [
      'User Journey Mapping',
      'iOS & Android Interface',
      'In-Cabin HMI Guidelines',
      'Usability Testing',
    ],
    mockupType: 'veloce',
    customImageUrl: '',
  },
  {
    id: 'lumia-design-system',
    title: 'Lumia - Enterprise SaaS Design System',
    category: 'Design Systems',
    client: 'Lumia Cloud Technologies',
    year: '2025',
    timeline: '12 Weeks',
    role: 'Design Systems Architect',
    summary:
      'Building a multi-brand token architecture and 140+ WCAG AA accessible React-ready components unifying six enterprise analytics products under one cohesive visual language.',
    challenge:
      'Six product squads maintained divergent component forks, causing inconsistent table patterns, accessibility regressions, and slow front-end handoff cycles.',
    solution:
      'Authored semantic W3C design tokens, strict 8pt spatial math, keyboard-first interaction specs, and interactive documentation paired directly with engineering storybook releases.',
    metrics: [
      { label: 'UI Build Velocity', value: '2.6x' },
      { label: 'Design-Dev Handoff', value: '-60%' },
      { label: 'Accessibility Audit', value: '100% AA' },
    ],
    deliverables: [
      'Semantic Token Architecture',
      '140+ Figma Components',
      'Accessibility Guidelines',
      'Governance Playbook',
    ],
    mockupType: 'lumia',
    customImageUrl: '',
  },
  {
    id: 'aurelia-wealth-platform',
    title: 'Aurelia - Private Wealth Portfolio',
    category: 'UI Design',
    client: 'Aurelia Capital Partners',
    year: '2025',
    timeline: '6 Weeks',
    role: 'Senior UI/UX Designer',
    summary:
      'Reimagining private banking reporting for high-net-worth clients with editorial typography, transparent fee breakdowns, and quarterly asset-allocation scenario modeling.',
    challenge:
      'Legacy PDF statements and dated web portals eroded client trust and forced advisors to spend hours manually walking clients through quarterly performance summaries.',
    solution:
      'Replaced dense spreadsheets with crisp narrative performance views, tabular asset ledgers, and interactive rebalancing previews that empower direct advisor-client collaboration.',
    metrics: [
      { label: 'Client Portal Logins', value: '+118%' },
      { label: 'Advisor Prep Time', value: '-4.5h/wk' },
      { label: 'NPS Improvement', value: '+29 pts' },
    ],
    deliverables: [
      'Client Portal Redesign',
      'Interactive Allocation Tools',
      'Editorial Report Templates',
      'Responsive Tablet Views',
    ],
    mockupType: 'aurelia',
    customImageUrl: '',
  },
];

export const SERVICES: ServiceItem[] = [
  {
    id: 'ui-ux-design',
    number: '01.',
    title: 'UI/UX Product Design',
    shortDescription:
      'End-to-end digital product interfaces crafted from user research through high-fidelity interactive prototypes.',
    fullDescription:
      'I partner with founders and product leaders to turn complex workflows into intuitive web and SaaS experiences. Every screen is validated against real user mental models, visual clarity, and conversion goals.',
    deliverables: [
      'Information architecture & user flows',
      'Wireframes & interactive Figma prototypes',
      'High-fidelity UI & micro-interaction specs',
      'Developer-ready handoff documentation',
    ],
    typicalTimeline: '4–8 weeks',
    startingRate: 'From $6,500',
  },
  {
    id: 'design-systems',
    number: '02.',
    title: 'Design Systems & Tokens',
    shortDescription:
      'Scalable component libraries, semantic color/type tokens, and governance rules built for growing product teams.',
    fullDescription:
      'Eliminate visual drift and accelerate engineering velocity with a unified component library engineered for WCAG AA contrast, responsive grids, and effortless multi-squad adoption.',
    deliverables: [
      'Design token hierarchy (color, spacing, type)',
      'Auto-layout Figma component libraries',
      'Interactive state & accessibility specs',
      'Engineering sync & documentation hub',
    ],
    typicalTimeline: '6–10 weeks',
    startingRate: 'From $9,000',
  },
  {
    id: 'mobile-web-apps',
    number: '03.',
    title: 'Mobile & Web Applications',
    shortDescription:
      'Native iOS, Android, and responsive web interfaces designed for fluid touch ergonomics and rapid task completion.',
    fullDescription:
      'From fintech wallets to connected hardware companions, I craft tactile mobile interfaces that feel native to every platform while preserving unmistakable brand character.',
    deliverables: [
      'Platform-native iOS & Android UI',
      'Gesture & motion choreography',
      'Clickable user-testing builds',
      'App Store showcase visuals',
    ],
    typicalTimeline: '4–6 weeks',
    startingRate: 'From $5,800',
  },
  {
    id: 'ux-audits',
    number: '04.',
    title: 'UX Audits & Conversion Strategy',
    shortDescription:
      'Deep heuristic reviews and targeted redesigns that remove friction from onboarding, checkout, and dashboards.',
    fullDescription:
      'Already have a live product that underperforms? I conduct a structured teardown of your core journeys and deliver prioritized, immediately actionable UI improvements.',
    deliverables: [
      'Annotated heuristic teardown report',
      'Funnel friction & accessibility audit',
      'Redesigned key high-impact screens',
      '90-day product UX roadmap',
    ],
    typicalTimeline: '2 weeks',
    startingRate: 'From $3,200',
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 't1',
    quote:
      'Anthony completely transformed how our traders interact with Bitx. Within six weeks of launching his redesigned dashboard, order execution speed jumped 42% and support complaints around navigation nearly vanished.',
    author: 'Marcus Vance',
    role: 'VP of Product',
    company: 'Bitx Exchange Ltd.',
    outcome: '+42% faster trade execution',
    initials: 'MV',
  },
  {
    id: 't2',
    quote:
      'Rarely do you find a designer who speaks both editorial craft and front-end systems architecture fluently. The Lumia design system Anthony built cut our UI delivery cycle in half across six engineering squads.',
    author: 'Elena Rostova',
    role: 'Head of Engineering',
    company: 'Lumia Cloud Technologies',
    outcome: '2.6x faster UI delivery',
    initials: 'ER',
  },
  {
    id: 't3',
    quote:
      'From discovery workshops to the final mobile prototype, Anthony brought rare clarity and calm rigor. Our EV companion app went from a 3.6 to a 4.9 App Store rating in a single release cycle.',
    author: 'Daniel Lindqvist',
    role: 'Co-Founder & CPO',
    company: 'Veloce Mobility Group',
    outcome: '4.9 App Store rating',
    initials: 'DL',
  },
];

export const BLOG_ARTICLES: BlogArticle[] = [
  {
    id: 'tokenized-design-systems',
    title: 'Scaling Tokenized Design Systems Without Killing Creative Craft',
    category: 'Design Systems',
    date: 'October 14, 2026',
    readTime: '5 min read',
    image: PORTFOLIO_ASSETS.blogDesignSystems,
    excerpt:
      'How to structure semantic color, spacing, and typography tokens so product teams ship twice as fast without making every screen feel sterile.',
    content: [
      'Most design systems fail for one of two opposite reasons: either they are too loose to stop visual drift, or they are so rigid that product designers feel reduced to assembling Lego bricks with zero room for hierarchy or storytelling.',
      'The turning point on my enterprise engagements has been separating primitive tokens from semantic intent tokens. Instead of naming a color "Orange-500", we encode its role—"accent-action-primary"—and pair it with a strict 60-30-10 surface budget.',
      'Equally important is documenting spatial rhythm alongside components. When engineers and designers share exact container-padding versus inner-gap rules, 80% of polish review comments disappear before the first pull request is opened.',
      'A healthy system should protect baseline quality—accessibility, contrast, tabular numerals, focus states—so teams can invest their creative energy into solving hard user problems.',
    ],
  },
  {
    id: 'cognitive-load-crypto-dashboards',
    title: 'Reducing Cognitive Load in High-Density Financial Dashboards',
    category: 'UX Research',
    date: 'September 28, 2026',
    readTime: '6 min read',
    image: PORTFOLIO_ASSETS.blogCryptoUx,
    excerpt:
      'Lessons from redesigning the Bitx trading dashboard: why calm whitespace and selective high-contrast surfaces outperform wall-to-wall neon charts.',
    content: [
      'Financial and crypto interfaces have long suffered from the cockpit fallacy—the assumption that power users equate visual density with professional capability. In usability sessions, the opposite consistently proves true.',
      'When every KPI card competes with bright borders, pulsing dots, and rainbow charts, users take significantly longer to spot an actual price inflection or confirm an order value.',
      'During the Bitx redesign, we moved market context onto a crisp light surface using tabular monospace figures for exact decimal alignment, while reserving a dark high-contrast container exclusively for the active Buy/Sell order ticket.',
      'That single focal contrast separation immediately reduced mis-clicks during volatile market windows and lifted completed trade volume by over 40%.',
    ],
  },
  {
    id: 'motion-200ms-rule',
    title: 'The 200ms Rule: Designing Micro-Interactions That Feel Instant',
    category: 'Interaction Design',
    date: 'August 19, 2026',
    readTime: '4 min read',
    image: PORTFOLIO_ASSETS.blogMicroInteractions,
    excerpt:
      'Practical motion curves and compositor-only transitions that give digital products tactile physical confidence without slowing down repeat users.',
    content: [
      'The first time a user sees an elaborate 900ms entrance animation, it feels delightful. The fiftieth time they open that same panel during a workday, it feels like an obstacle.',
      'For everyday UI controls—dropdowns, segmented tabs, hover elevations, and drawer reveals—aim for a settling duration between 120ms and 200ms using an exponential ease-out curve such as cubic-bezier(0.16, 1, 0.3, 1).',
      'Always restrict animated properties to transform and opacity so the browser stays locked at 60–120fps on every device, and honor prefers-reduced-motion as a first-class accessibility requirement rather than an afterthought.',
    ],
  },
];

export const RESUME_DATA: ResumeData = {
  fullName: 'Anthony Mercer',
  role: 'Senior UI/UX & Product Designer',
  location: 'San Francisco, CA (Available Worldwide)',
  email: 'anthony@qurifolio.design',
  website: 'qurifolio.design',
  summary:
    'Passionate UI/UX designer with 10+ years of experience crafting high-clarity digital products, scalable design systems, and conversion-focused web & mobile interfaces for fintech, mobility, and enterprise SaaS teams.',
  experience: [
    {
      period: '2022 — Present',
      role: 'Principal UI/UX Designer & Founder',
      company: 'Qurifolio Studio',
      highlights: [
        'Led product design and design system architecture for 24+ SaaS, fintech, and mobility clients including Bitx Exchange and Veloce.',
        'Delivered measurable product lifts averaging +38% activation and 2x faster front-end implementation velocity.',
      ],
    },
    {
      period: '2019 — 2022',
      role: 'Lead Product Designer',
      company: 'Kinetix Digital Labs',
      highlights: [
        'Directed a cross-functional team of 5 UI/UX designers across core analytics dashboards and native mobile applications.',
        'Established a multi-platform design token system adopted across 40+ engineers.',
      ],
    },
    {
      period: '2016 — 2019',
      role: 'UI/UX Designer',
      company: 'Northstar Interactive',
      highlights: [
        'Designed responsive web platforms, interactive prototypes, and brand identity systems for seed-to-Series B startups.',
      ],
    },
  ],
  skills: [
    'UI/UX Architecture',
    'Design Systems & Tokens',
    'Figma & Prototyping',
    'Data Visualization',
    'Mobile iOS & Android',
    'Usability Research',
    'Accessibility (WCAG AA)',
    'HTML / CSS / React Fluency',
  ],
  awards: [
    'Awwwards Site of the Day — Bitx Exchange (2026)',
    'Red Dot Interface Design Distinction — Veloce EV (2025)',
    'FWA of the Day — Lumia Token Hub (2025)',
  ],
};

export const DEFAULT_SITE_CONTENT: SiteContent = {
  brand: {
    name: 'Qurifolio',
    logoImageUrl: '',
    accentColor: '#FF8A00',
    ctaLabel: 'DOWNLOAD CV',
    navLabels: {
      home: 'HOME',
      about: 'ABOUT US',
      services: 'SERVICES',
      project: 'PROJECT',
      blog: 'BLOG',
      contact: 'CONTACT',
    },
  },
  hero: {
    line1: "I'M A UI/UX",
    line2: 'DESIGNER',
    hollowWord: 'SIGN',
    portraitUrl: PORTFOLIO_ASSETS.heroPortrait,
    useChromaCutout: true,
    scrollBadgeText: 'SCROLL DOWN . SCROLL DOWN .',
  },
  about: {
    eyebrow: 'HELLO',
    heading: "I'M ANTHONY",
    bio: 'Passionate UI/UX designer dedicated to crafting exceptional digital experiences. With a keen eye for detail and a user-centric approach, I transform ideas into intuitive and visually stunning designs.',
    portraitUrl: PORTFOLIO_ASSETS.aboutPortrait,
    useChromaCutout: true,
    stats: ABOUT_STATS,
  },
  projectsSection: {
    heading: 'Featured Project',
    items: PROJECTS,
  },
  servicesSection: {
    eyebrow: 'Services & Capabilities',
    heading: 'Design craft built for real product outcomes',
    description:
      'Whether launching a flagship zero-to-one product or scaling a mature design system, every engagement pairs crisp visual craft with measurable usability gains.',
    ctaLabel: 'Start a Conversation',
    items: SERVICES,
  },
  testimonialsSection: {
    eyebrow: 'Client Perspectives',
    heading: 'Trusted by product leaders',
    items: TESTIMONIALS,
  },
  blogSection: {
    eyebrow: 'Design Journal',
    heading: 'Latest Articles',
    description:
      'Field notes on UI architecture, tokenized design systems, and crafting calm high-density digital products.',
    items: BLOG_ARTICLES,
  },
  resume: RESUME_DATA,
  contact: {
    eyebrow: 'Get In Touch',
    heading: "Let's craft your next digital product",
    description:
      'Available for select Q1/Q2 UI/UX product engagements, design systems, and advisory partnerships. Replies within one business day.',
    email: 'anthony@qurifolio.design',
    location: 'San Francisco, CA · Working Worldwide',
    responseNote: 'No spam · Direct response from Anthony',
    copyright: '© 2026 Qurifolio. All rights reserved.',
  },
};

export function getSafeUrl(url: string | undefined): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return trimmed;
    }
  } catch {
    return '';
  }
  return '';
}

export function mergeWithDefaultContent(raw: Partial<SiteContent> | null | undefined): SiteContent {
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SITE_CONTENT);
  }
  return {
    brand: {
      ...DEFAULT_SITE_CONTENT.brand,
      ...(raw.brand ?? {}),
      navLabels: {
        ...DEFAULT_SITE_CONTENT.brand.navLabels,
        ...(raw.brand?.navLabels ?? {}),
      },
    },
    hero: {
      ...DEFAULT_SITE_CONTENT.hero,
      ...(raw.hero ?? {}),
    },
    about: {
      ...DEFAULT_SITE_CONTENT.about,
      ...(raw.about ?? {}),
      stats: Array.isArray(raw.about?.stats)
        ? raw.about.stats
        : DEFAULT_SITE_CONTENT.about.stats,
    },
    projectsSection: {
      ...DEFAULT_SITE_CONTENT.projectsSection,
      ...(raw.projectsSection ?? {}),
      items: Array.isArray(raw.projectsSection?.items)
        ? raw.projectsSection.items
        : DEFAULT_SITE_CONTENT.projectsSection.items,
    },
    servicesSection: {
      ...DEFAULT_SITE_CONTENT.servicesSection,
      ...(raw.servicesSection ?? {}),
      items: Array.isArray(raw.servicesSection?.items)
        ? raw.servicesSection.items
        : DEFAULT_SITE_CONTENT.servicesSection.items,
    },
    testimonialsSection: {
      ...DEFAULT_SITE_CONTENT.testimonialsSection,
      ...(raw.testimonialsSection ?? {}),
      items: Array.isArray(raw.testimonialsSection?.items)
        ? raw.testimonialsSection.items
        : DEFAULT_SITE_CONTENT.testimonialsSection.items,
    },
    blogSection: {
      ...DEFAULT_SITE_CONTENT.blogSection,
      ...(raw.blogSection ?? {}),
      items: Array.isArray(raw.blogSection?.items)
        ? raw.blogSection.items
        : DEFAULT_SITE_CONTENT.blogSection.items,
    },
    resume: {
      ...DEFAULT_SITE_CONTENT.resume,
      ...(raw.resume ?? {}),
      experience: Array.isArray(raw.resume?.experience)
        ? raw.resume.experience
        : DEFAULT_SITE_CONTENT.resume.experience,
      skills: Array.isArray(raw.resume?.skills)
        ? raw.resume.skills
        : DEFAULT_SITE_CONTENT.resume.skills,
      awards: Array.isArray(raw.resume?.awards)
        ? raw.resume.awards
        : DEFAULT_SITE_CONTENT.resume.awards,
    },
    contact: {
      ...DEFAULT_SITE_CONTENT.contact,
      ...(raw.contact ?? {}),
    },
  };
}
