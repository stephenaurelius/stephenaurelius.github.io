import { Portfolio, Project } from './models';

const GH = 'https://github.com/stephenaurelius';

// Public GitHub projects. Images are illustrative previews; replace them with real screenshots from /admin.
export const GITHUB_PROJECTS: Omit<Project, 'id'>[] = [
  {
    title: 'MiniPocket', role: 'Mobile Developer · Personal project', category: 'Mobile',
    description: 'A clean, offline money manager for Android built with Flutter: transactions, accounts, budgets, charts and Excel export.',
    details: 'Income, expense and transfer transactions with categories and subcategories, notes and dates.\nBank notification detection (BCA money in/out) added after review or automatically.\nAccounts (cash, bank, card, e-wallet, savings, investment) with multi-currency support and editable exchange rates.\nMonthly navigation, search, filters, budgets per category and recurring transactions.\nPie, bar and line charts with monthly summaries.\nExport to Excel with native charts, backup/restore, import from Money Manager (Realbyte) backups, and Google sign-in with automatic Drive backup.\nEnglish and Indonesian, light/dark theme, optional PIN and biometric lock.',
    tags: ['Flutter', 'Dart', 'SQLite', 'Riverpod', 'fl_chart', 'Android'],
    images: ['projects/minipocket.jpg'], link: `${GH}/MiniPocket`,
  },
  {
    title: "Let's Split", role: 'Mobile Developer · Personal project', category: 'Mobile',
    description: 'A minimalist Android app for splitting a bill: scan the receipt, tag who had what, and share each person\'s total.',
    details: 'On-device receipt OCR (Google ML Kit), no account or API key, works offline.\nIgnores store info and reads only the itemized section; tax, service charge and discounts are detected automatically and split proportionally.\nQuantity support, shared items, saved people and contacts, bank accounts shown as "Transfer to".\nManual entry and editing, WhatsApp-friendly summary sharing and bill history.\nDownload the APK from the GitHub releases page.',
    tags: ['Kotlin', 'Android', 'ML Kit OCR', 'Offline-first'],
    images: ['projects/letssplit.jpg'], link: `${GH}/LetsSplit`,
  },
  {
    title: 'Auto Dynamic Lyric', role: 'Mobile Developer · Personal project', category: 'Mobile',
    description: 'Shows time-synced lyrics on the Android Auto screen, like Apple\'s dynamic lyrics, for whatever music app is playing.',
    details: 'A companion app: it watches the playing track (Spotify, YouTube Music and others), fetches synced lyrics from LRCLIB (no API key), and exposes its own Android Auto media session.\nThe title is the current lyric line, the artist is the next line and the album is the previous line.\nPlay/pause/skip/seek from the car are forwarded to the real player. Lyrics are cached locally.',
    tags: ['Kotlin', 'Android Auto', 'MediaSession', 'LRCLIB'],
    images: ['projects/autodynamiclyric.jpg'], link: `${GH}/AutoDynamicLyric`,
  },
  {
    title: 'This Portfolio', role: 'Designer & Developer', category: 'Web',
    description: 'This site: an animated Angular portfolio with a running corgi, and a Firebase-powered owner-only backoffice.',
    details: 'Angular 20 standalone components and signals, hosted on GitHub Pages and deployed with GitHub Actions.\nFirebase Auth and Firestore power a no-code backoffice for editing projects, skills and experience, with an inbox for contact messages.',
    tags: ['Angular', 'TypeScript', 'Firebase', 'GitHub Pages'],
    images: [], link: `${GH}/stephenaurelius.github.io`,
  },
];

// Shown until you save your own data from /admin.
export const DEFAULT_DATA: Omit<Portfolio, 'projects'> & { projects: Omit<Project, 'id'>[] } = {
  profile: {
    name: 'Stephen Aurelius',
    roles: ['Software Engineer', 'Backend Developer', 'Integration Specialist', 'Network Automation Engineer'],
    summary:
      'Versatile Software Engineer with 5+ years across fintech, network automation, and enterprise systems. I build scalable banking apps, automate network systems, and support global ERP operations.',
    email: 'stepph09@gmail.com',
    phone: '+62-822-9885-8187',
    location: 'Singapore',
    photo: 'photo.jpg',
    linkedin: 'https://www.linkedin.com/in/stephenaurelius/',
    github: 'https://github.com/stephenaurelius',
    upwork: 'https://www.upwork.com/freelancers/~01f81cc8251850cd48',
  },
  stats: [
    { value: 5, suffix: '+', label: 'Years experience' },
    { value: 1, suffix: 'M+', label: 'Banking app users' },
    { value: 60, suffix: '%', label: 'Less downtime' },
    { value: 40, suffix: '%', label: 'Less manual ops' },
  ],
  skills: [
    { group: 'Languages & Frameworks', items: ['Java', 'Python', 'JavaScript', 'TypeScript', 'Angular'] },
    { group: 'Backend', items: ['Node.js', 'Spring MVC', 'Spring Boot'] },
    { group: 'Databases', items: ['Oracle SQL', 'MySQL'] },
    { group: 'DevOps & Tools', items: ['Git', 'Docker', 'Postman'] },
    { group: 'Network Automation', items: ['NSO', 'YANG'] },
    { group: 'ERP & Integration', items: ['Dynamics AX 2009', 'Dynamics 365', 'MuleSoft', 'Salesforce'] },
  ],
  experience: [
    {
      company: 'TD Williamson', role: 'Software Engineer', place: 'Singapore', period: '04/2024 – present',
      points: [
        'Single-handedly integrated Salesforce and Dynamics 365 using MuleSoft for real-time, cross-unit data flow.',
        'Contributed to AX-to-D365 migration, ensuring smooth data transition and business continuity.',
        'Maintained Dynamics AX 2009 across global regions (FEAP, NA, WE, Norway), improving reliability.',
        'Built automation scripts for AX 2009 batch jobs, cutting manual overhead by 30%.',
      ],
    },
    {
      company: 'Data Ductus', role: 'Software Engineer', place: 'Singapore', period: '01/2022 – 03/2024',
      points: [
        'Delivered high-performance network automation with NSO and YANG models.',
        'Integrated 3rd-party tools to boost scalability and reduce manual operations by 40%.',
        'Led code reviews to standardize practices and improve maintainability.',
        'Took part in solution design and architecture reviews for client deployments.',
      ],
    },
    {
      company: 'Wirecard Technologies Indonesia', role: 'Software Engineer', place: 'Indonesia', period: '05/2019 – 12/2021',
      points: [
        'Built core banking features (online payments, transfer scheduling, receipts) used by 1M+ users.',
        'Resolved critical production issues, cutting service downtime by up to 60%.',
        'Added backend logging and monitoring, improving issue traceability by 50%.',
        'Mentored junior engineers on secure coding and deployment flows.',
      ],
    },
  ],
  education: { school: 'President University', degree: 'Bachelor of Science', period: '2016 – 2020', note: 'GPA 3.25' },
  projects: [
    ...GITHUB_PROJECTS,
    {
      title: 'Affin Bank Project', role: 'Software Engineer', category: 'Fintech',
      description: 'Enhanced and developed new features for an internet banking web application: online payments, receipts, transfer schedules and more.',
      tags: ['Java', 'Spring MVC', 'Hibernate', 'SQL', 'JavaScript'], images: [], details: '', link: '',
    },
    {
      title: 'MuleSoft Integrations', role: 'ERP Developer', category: 'Integration',
      description: 'Integrated Salesforce and Dynamics 365 for real-time, cross-unit data flow. Contributed to AX-to-D365 migration and automated AX 2009 batch jobs (-30% manual workload).',
      tags: ['MuleSoft', 'API Integration', 'Dynamics 365', 'Salesforce', 'Dynamics ERP'], images: [], details: '', link: '',
    },
    {
      title: 'NSO Web Portal', role: 'Software Engineer', category: 'Network',
      description: 'Network automation portal on Cisco NSO and YANG models with Camunda workflow integration. Reduced manual operations by 40%.',
      tags: ['Angular', 'Angular Material', 'AngularJS', 'Java', 'Network Software'], images: [], details: '', link: '',
    },
  ],
};
