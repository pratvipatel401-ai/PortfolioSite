export interface ProjectMetric {
  label: string;
  value: string;
}

export interface ProjectItem {
  id: string;
  year: string;
  title: string;
  role: string;
  problem: string;
  solution: string;
  impact: string;
  stack: string[];
  systems: string[];
  architecture: string;
  image: string;
  domains: string[];
  stackTags: string[];
  metrics: ProjectMetric[];
  github?: string;
}

export const PROFILE = {
  name: 'Pratvi Patel',
  shortName: 'Pratvi',
  tagline: 'Turning everyday ideas into reliable web apps.',
  role: 'Web & Full-Stack Developer',
  summary:
    'Computer Science undergraduate skilled in Java, with working knowledge of Python and SQL. Built academic web applications and joined hackathons and technical workshops. Seeking an entry-level Web Development and Full-Stack Development role.',
  location: 'Bharuch, Gujarat, India',
  coords: 'BHARUCH · IN · 21.70°N 72.99°E',
  email: 'pratvipatel401@gmail.com',
  phone: '+91 9313044490',
  phoneDisplay: '+91 93130 44490',
  github: 'https://github.com/pratvipatel401-ai',
  githubHandle: 'pratvipatel401-ai',
  linkedin: 'https://www.linkedin.com/in/pratvi-himanshu-patel-4a2129245/',
  linkedinHandle: 'pratvi-himanshu-patel',
  education: {
    degree: 'Integrated B.Tech in Computer Science Engineering',
    institution: 'Parul University, Vadodara, Gujarat',
    period: '2021 – Present',
  },
  languages: [
    { name: 'English', level: 'Intermediate' },
    { name: 'Hindi', level: 'Fluent' },
    { name: 'Gujarati', level: 'Native' },
  ],
};

export const PROJECTS: ProjectItem[] = [
  {
    id: 'safarnama',
    year: '2025',
    title: 'Safarnama',
    role: 'Travel Management App · Team Project',
    problem:
      'Travelers often split trip plans, routes, and shared expenses across separate spreadsheets, notes, and map apps, making group travel hard to coordinate.',
    solution:
      'A cross-platform travel app for managing trips and tracking expenses with secure email login, live device location support, Mapbox map views, and file import/export.',
    impact:
      'Delivered as a collaborative team project with portable trip data — users can import itineraries from files and export structured records to CSV and Excel.',
    stack: ['React', 'TypeScript', 'Supabase', 'Capacitor', 'Tailwind CSS', 'Mapbox'],
    systems: [
      'Secure email authentication and session management via Supabase',
      'Device geolocation integration paired with interactive Mapbox map view',
      'Trip data import pipeline from external files into structured records',
      'One-click export to both CSV and Excel formats for offline sharing',
      'Cross-platform web and mobile packaging built with Capacitor',
    ],
    architecture:
      'React + TypeScript SPA · Capacitor native shell · Supabase Auth & Database · Mapbox GL view · CSV/Excel import & export layer',
    image: '/projects/safarnama.svg',
    domains: ['Full-stack', 'Travel', 'Team Project'],
    stackTags: ['React', 'TypeScript', 'Supabase', 'Maps'],
    metrics: [
      { label: 'Mode', value: 'Team Project' },
      { label: 'Mapping', value: 'Mapbox + GPS' },
      { label: 'Exports', value: 'CSV · Excel' },
      { label: 'Auth', value: 'Email login' },
    ],
    github: 'https://github.com/pratvipatel401-ai',
  },
  {
    id: 'traveloop',
    year: '2025',
    title: 'Traveloop',
    role: 'Travel Planning Web App',
    problem:
      'Planning multi-day trips becomes messy when day-wise schedules, budgets, packing checklists, and private notes live in disconnected documents.',
    solution:
      'A unified trip planner offering day-wise itineraries, budget tracking, packing lists, and notes — complete with read-only share links and strict database access rules.',
    impact:
      'Enables effortless trip sharing without granting edit access, while PostgreSQL Row Level Security ensures every traveler’s private data stays protected.',
    stack: ['Next.js', 'React', 'TypeScript', 'Supabase', 'PostgreSQL'],
    systems: [
      'Day-wise itinerary builder connected to budget tracking and notes',
      'Interactive packing checklist scoped per trip for quick pre-travel prep',
      'Public read-only share links allowing others to view trips without editing',
      'User data isolated at the database layer using PostgreSQL Row Level Security (RLS)',
    ],
    architecture:
      'Next.js App Router · React + TypeScript · Supabase PostgreSQL · RLS access policies · Read-only share token routes',
    image: '/projects/traveloop.svg',
    domains: ['Full-stack', 'Travel'],
    stackTags: ['Next.js', 'React', 'TypeScript', 'Supabase'],
    metrics: [
      { label: 'Core', value: 'Day-wise plans' },
      { label: 'Sharing', value: 'Read-only links' },
      { label: 'Security', value: 'Postgres RLS' },
      { label: 'Database', value: 'PostgreSQL' },
    ],
    github: 'https://github.com/pratvipatel401-ai',
  },
  {
    id: 'civic-issue-tracker',
    year: '2025',
    title: 'Civic Issue Tracker',
    role: 'City Problem Reporting System',
    problem:
      'Civic complaints like potholes or broken streetlights lack clear location context, photo evidence, and role-specific workflows between admins, departments, and field teams.',
    solution:
      'A city problem reporting web app with separate dashboards for admins, field workers, and departments, featuring GPS-tagged issue reporting, photo uploads, and an interactive map.',
    impact:
      'Brings visual clarity to local infrastructure issues by plotting every submitted report directly on an interactive Leaflet map for coordinated resolution.',
    stack: ['Next.js', 'React', 'TypeScript', 'Supabase', 'Leaflet'],
    systems: [
      'Dedicated role-based dashboards for admins, field workers, and departments',
      'Issue submission workflow with automatic GPS location capture and photo upload',
      'Interactive Leaflet map displaying reported issues and their spatial clusters',
      'Centralized Supabase backend storing report metadata, coordinates, and media',
    ],
    architecture:
      'Next.js App Router · Role-specific dashboards (Admin / Field / Dept) · Supabase DB & Storage · Leaflet interactive map',
    image: '/projects/civic-tracker.svg',
    domains: ['Full-stack', 'Civic Tech'],
    stackTags: ['Next.js', 'React', 'TypeScript', 'Supabase', 'Maps'],
    metrics: [
      { label: 'Roles', value: 'Admin · Field · Dept' },
      { label: 'Reports', value: 'GPS + Photo' },
      { label: 'Mapping', value: 'Leaflet map' },
      { label: 'Backend', value: 'Supabase' },
    ],
    github: 'https://github.com/pratvipatel401-ai',
  },
];

export const DOMAIN_FILTERS = ['Full-stack', 'Travel', 'Civic Tech', 'Team Project'];
export const STACK_FILTERS = ['React', 'Next.js', 'TypeScript', 'Supabase', 'Maps'];

export const PRINCIPLES = [
  {
    n: '01',
    title: 'Strong core fundamentals',
    body: 'Grounded in Java, Python, and SQL from Computer Science coursework, focusing on readable logic, clean data structures, and dependable database schemas.',
  },
  {
    n: '02',
    title: 'Real-world web workflows',
    body: 'Every project solves a practical day-to-day problem — from group trip coordination and CSV/Excel exports to role-based civic issue dashboards.',
  },
  {
    n: '03',
    title: 'Security & access by default',
    body: 'Using Supabase authentication, read-only share links, and PostgreSQL Row Level Security so user data is properly scoped and protected from the start.',
  },
  {
    n: '04',
    title: 'Hackathon & team energy',
    body: 'Two-time Smart India Hackathon participant (2024, 2025) and active workshop attendee — comfortable collaborating, presenting, and shipping under deadlines.',
  },
];

export const SKILL_GROUPS = [
  {
    label: 'Programming',
    items: ['Java', 'Python', 'SQL'],
  },
  {
    label: 'Web Technologies',
    items: ['HTML', 'CSS', 'JavaScript', 'React', 'Next.js', 'TypeScript', 'Tailwind CSS'],
  },
  {
    label: 'Database & Tools',
    items: ['SQL', 'MongoDB', 'Supabase', 'Git', 'MS Office', 'Capacitor'],
  },
  {
    label: 'Soft Skills',
    items: [
      'Communication',
      'Team Collaboration',
      'Analytical Thinking',
      'Presentation Skills',
      'Project Coordination',
    ],
  },
];

export const CERTIFICATIONS = [
  { title: 'NPTEL – Introduction to Internet of Things (IoT)', issuer: 'NPTEL', date: 'Nov 2026' },
  { title: 'Introduction to Data Science', issuer: 'Cisco', date: 'Dec 2025' },
  { title: 'Artificial Intelligence Fundamentals', issuer: 'IBM SkillsBuild', date: 'Sep 2025' },
  { title: 'AI Fundamentals with IBM SkillsBuild', issuer: 'Cisco', date: 'Aug 2025' },
  { title: 'AWS Academy Graduate: Cloud Foundations', issuer: 'Amazon Web Services', date: 'Aug 2025' },
];

export const ACHIEVEMENTS = [
  'Participated in Smart India Hackathon — 2024, 2025',
  'Participated in multiple technical workshops on AI, ML, and Software Development',
];

export const CONTACT_LINKS = [
  {
    label: 'Email',
    value: 'pratvipatel401@gmail.com',
    href: 'mailto:pratvipatel401@gmail.com',
  },
  {
    label: 'GitHub',
    value: 'pratvipatel401-ai',
    href: 'https://github.com/pratvipatel401-ai',
  },
  {
    label: 'LinkedIn',
    value: 'pratvi-himanshu-patel',
    href: 'https://www.linkedin.com/in/pratvi-himanshu-patel-4a2129245/',
  },
  {
    label: 'Phone',
    value: '+91 93130 44490',
    href: 'tel:+919313044490',
  },
];
