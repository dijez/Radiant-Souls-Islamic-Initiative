export type ProgrammeStatus = "Active" | "Upcoming" | "Planned";

export interface Pillar {
  id: string;
  title: string;
  eyebrow: string;
  description: string;
  focusAreas: string[];
  image: string;
  imageAlt: string;
  href: string;
}

export interface Programme {
  slug: string;
  title: string;
  pillarId: "islamic-education" | "youth-development" | "humanitarian-community";
  pillarLabel: string;
  status: ProgrammeStatus;
  summary: string;
  description: string;
  scheduleOrFormat: string;
  participationLabel: string;
  participationNote: string;
  image: string;
  imageAlt: string;
  isFeatured: boolean;
  smallerActivities?: {
    title: string;
    status: ProgrammeStatus;
    description: string;
  }[];
  supportAvailable: boolean;
}

export interface MediaReflectionItem {
  slug: string;
  category:
    | "Islamic Reminders"
    | "Qur'an & Hadith Reflections"
    | "Articles & Letters"
    | "Series & Campaigns"
    | "Youth Voices";
  title: string;
  excerpt: string;
  statusNote: string;
  featured?: boolean;
  image?: string;
  imageAlt?: string;
}

export type NewsCategory =
  | "All Updates"
  | "Announcements"
  | "Events"
  | "Programme Updates"
  | "Community Projects"
  | "Articles & Reflections";

export interface NewsItem {
  slug: string;
  category: Exclude<NewsCategory, "All Updates">;
  dateLabel: string;
  headline: string;
  preview: string;
  body: string[];
  image: string;
  imageAlt: string;
  isPlaceholder: boolean;
  featuredRank?: 1 | 2 | 3;
}

export interface ValueItem {
  english: string;
  arabic: string;
  transliteration: string;
  summary: string;
  iconKey: "sincerity" | "trust" | "compassion" | "service" | "excellence" | "community";
}

export const RSII_ORG = {
  name: "Radiant Souls Islamic Initiative",
  shortName: "RSII",
  motto: "Learn. Uplift. Serve.",
  statement: "Better People. A Kinder Community. A Brighter Ummah.",
  heroHeading: "Nurturing Faith. Inspiring Growth. Serving Communities.",
  heroSupport:
    "A generation grounded in faith, strengthened in character and committed to making a positive difference in the communities around them.",
  whoWeAreHeading: "Nurturing people. Strengthening communities.",
  whoWeAreCopy:
    "Radiant Souls Islamic Initiative (RSII) is a non-profit, non-political organisation dedicated to Islamic education, youth development, and practical community service. We seek to nurture people through sacred knowledge, personal growth, and compassionate action.",
  visionExact:
    "A generation of Radiant Souls: Muslims, women, and young people who are grounded in faith grow in character and serve their communities.",
  missionPointsExact: [
    "To nurture Islamic knowledge, reflection and personal growth.",
    "To develop young people as confident and sincere leaders.",
    "To serve communities through practical acts of kindness and relief.",
  ],
  cacNote:
    "Radiant Souls Islamic Initiative is registered with the Corporate Affairs Commission (CAC), Nigeria. (Exact legal registration wording and certificate display remain subject to final verification prior to public launch.)",
  accountabilityDraft:
    "Radiant Souls Islamic Initiative is committed to the responsible and transparent management of funds entrusted to the organisation. Contributions and donations are applied towards advancing RSII's charitable objectives. The organisation maintains financial records and operates within its established governance and accountability framework.",
  // Pending verification items (Part 19) — kept explicitly transparent
  pendingContacts: {
    proposedDomain: "radiantsouls.org (domain & email service configuration pending)",
    proposedEmail: "info@radiantsouls.org (not yet active)",
    whatsappStatus: "Official WhatsApp number awaiting Founder confirmation",
    socialStatus: "Official social media channels awaiting confirmation",
    addressStatus: "Public organisational address awaiting Founder confirmation",
  },
} as const;

export const PILLARS: Pillar[] = [
  {
    id: "islamic-education",
    title: "Islamic Education",
    eyebrow: "Pillar One — Learn",
    description:
      "Accessible, sound Islamic learning designed to build clarity in faith, thoughtful reflection, and everyday practice for Muslims across different stages of life.",
    focusAreas: [
      "Online Islamic Sessions & Workshops (Active)",
      "Guided reflections reviewed by qualified reviewers",
      "Structured, welcoming learning spaces",
    ],
    image: "/images/pillar-education.jpg",
    imageAlt:
      "Illustrative artwork representing Islamic education with open study books and warm light",
    href: "/initiatives#islamic-education",
  },
  {
    id: "youth-development",
    title: "Youth & Personal Development",
    eyebrow: "Pillar Two — Uplift",
    description:
      "Encouraging young people to grow in confidence, moral character, and purposeful leadership grounded in Islamic values and responsibility.",
    focusAreas: [
      "Leadership Programme (Planned)",
      "Teen Sessions & Youth Circle (Planned)",
      "Mentorship and character formation",
    ],
    image: "/images/pillar-youth.jpg",
    imageAlt:
      "Illustrative artwork representing youth mentorship and personal development around a shared table",
    href: "/initiatives#youth-development",
  },
  {
    id: "humanitarian-community",
    title: "Humanitarian & Community Development",
    eyebrow: "Pillar Three — Serve",
    description:
      "Practical acts of service and community relief that respond to real local needs with dignity, accountability, and care.",
    focusAreas: [
      "Friday Water Project (Active weekly activity)",
      "Ramadan Community Drive (Planned, subject to confirmation)",
      "Transparent project documentation",
    ],
    image: "/images/pillar-humanitarian.jpg",
    imageAlt:
      "Illustrative artwork representing compassionate community service, water distribution, and food support",
    href: "/initiatives#humanitarian-community",
  },
];

export const PROGRAMMES: Programme[] = [
  {
    slug: "friday-water-project",
    title: "Friday Water Project",
    pillarId: "humanitarian-community",
    pillarLabel: "Humanitarian & Community Development",
    status: "Active",
    summary:
      "An ongoing weekly initiative providing clean drinking water for worshippers and community members on Fridays.",
    description:
      "The Friday Water Project is an active weekly community service effort focused on providing clean, accessible drinking water in local community spaces on Jumu'ah. Rather than waiting for rare large campaigns, it puts consistent, practical kindness into action every week.",
    scheduleOrFormat: "Ongoing weekly Friday activity",
    participationLabel: "Support This Initiative",
    participationNote:
      "Support arrangements are being connected through Selar ahead of public launch.",
    image: "/images/water-project.jpg",
    imageAlt:
      "Illustrative artwork of clean drinking water prepared neatly outside a peaceful mosque courtyard",
    isFeatured: true,
    smallerActivities: [
      {
        title: "Ramadan Community Drive",
        status: "Planned",
        description:
          "Seasonal Ramadan water, dates, and food support activities currently in planning and subject to final confirmation and budget approval.",
      },
    ],
    supportAvailable: true,
  },
  {
    slug: "online-islamic-sessions",
    title: "Online Islamic Sessions & Workshops",
    pillarId: "islamic-education",
    pillarLabel: "Islamic Education",
    status: "Active",
    summary:
      "Ongoing online learning sessions and workshops nurturing sound Islamic knowledge, reflection, and community growth.",
    description:
      "Our Online Islamic Sessions & Workshops create accessible spaces for Muslims to deepen their understanding of Islam, ask questions respectfully, and translate knowledge into daily character and service. Topic outlines and religious materials undergo Founder and qualified scholarly review.",
    scheduleOrFormat: "Ongoing online educational sessions & workshops",
    participationLabel: "Enquire to Join",
    participationNote:
      "Visitors may enquire for upcoming session schedules via the Contact Us page while open registration links are finalised.",
    image: "/images/pillar-education.jpg",
    imageAlt:
      "Illustrative artwork showing Islamic study materials and warm light through geometric arches",
    isFeatured: true,
    supportAvailable: true,
  },
  {
    slug: "leadership-programme",
    title: "Leadership Programme",
    pillarId: "youth-development",
    pillarLabel: "Youth & Personal Development",
    status: "Planned",
    summary:
      "A structured development programme in preparation to nurture confident, ethical, and service-minded young leaders.",
    description:
      "The Leadership Programme is currently in development under RSII's Youth & Personal Development pillar. Registration is not yet open; interested youth, parents, and mentors are welcome to express interest so they can be notified once launch details and safeguarding arrangements are confirmed.",
    scheduleOrFormat: "In development — launch date not yet confirmed",
    participationLabel: "Express Interest",
    participationNote:
      "Planned programme: registration is not open yet. Express interest to receive updates when confirmed.",
    image: "/images/pillar-youth.jpg",
    imageAlt:
      "Illustrative artwork of young Muslims in a thoughtful leadership and mentorship discussion",
    isFeatured: true,
    smallerActivities: [
      {
        title: "Teen Sessions",
        status: "Planned",
        description:
          "Age-appropriate learning and mentorship spaces for teenagers, subject to parental consent and safeguarding frameworks.",
      },
      {
        title: "Youth Circle",
        status: "Planned",
        description:
          "Peer dialogue and community reflection circles currently being shaped within the youth pillar.",
      },
    ],
    supportAvailable: true,
  },
];

export const MEDIA_REFLECTIONS: MediaReflectionItem[] = [
  {
    slug: "nurturing-sincerity-in-service",
    category: "Islamic Reminders",
    title: "Sincerity in Everyday Learning and Service",
    excerpt:
      "Editorial preview slot for RSII's Islamic Reminders stream — exploring how intention anchors both personal growth and community service.",
    statusNote: "Editorial preview — full article pending Founder & scholarly review",
    featured: true,
    image: "/images/pillar-education.jpg",
    imageAlt: "Illustrative editorial artwork for Islamic Reminders",
  },
  {
    slug: "reflections-for-young-hearts",
    category: "Youth Voices",
    title: "Growing in Character Within Our Communities",
    excerpt:
      "A space reserved for thoughtful reflections from young Muslims navigating study, faith, and practical service.",
    statusNote: "Editorial preview — pending review prior to publication",
  },
  {
    slug: "letters-ahead-of-ramadan",
    category: "Articles & Letters",
    title: "Preparing Hearts and Hands for Purposeful Giving",
    excerpt:
      "Editorial framework for organisational letters and seasonal campaigns, reviewed for religious accuracy before release.",
    statusNote: "Editorial preview — pending review prior to publication",
  },
];

export const MEDIA_CATEGORIES = [
  "Islamic Reminders",
  "Qur'an & Hadith Reflections",
  "Articles & Letters",
  "Series & Campaigns",
  "Youth Voices",
] as const;

export const NEWS_CATEGORIES: NewsCategory[] = [
  "All Updates",
  "Announcements",
  "Events",
  "Programme Updates",
  "Community Projects",
  "Articles & Reflections",
];

// Honest structural sample updates clearly marked isPlaceholder: true per Part 7.2 & 14.9
export const NEWS_UPDATES: NewsItem[] = [
  {
    slug: "official-website-development-progress",
    category: "Announcements",
    dateLabel: "Draft — Pending Verification",
    headline: "RSII Official Digital Platform in Development Ahead of Ramadan 2027",
    preview:
      "This layout preview demonstrates how verified organisational announcements will appear once approved by leadership.",
    body: [
      "This entry is a structural placeholder illustrating the RSII News & Updates reading experience. Verified news articles and confirmed publication dates will replace sample previews prior to public launch.",
      "Radiant Souls Islamic Initiative is preparing its official website to share verified programme updates, community project reports, and clear participation pathways ahead of Ramadan 2027.",
    ],
    image: "/images/hero-community.jpg",
    imageAlt: "Illustrative community artwork — verified RSII photography pending",
    isPlaceholder: true,
    featuredRank: 1,
  },
  {
    slug: "friday-water-project-ongoing-activity",
    category: "Community Projects",
    dateLabel: "Ongoing Weekly Activity",
    headline: "Friday Water Project Continues Weekly Community Distribution",
    preview:
      "Sample project update card representing ongoing weekly drinking water support under the Humanitarian & Community Development pillar.",
    body: [
      "The Friday Water Project is an active weekly RSII activity providing clean drinking water for community members.",
      "Detailed field updates, verified distribution summaries, and approved photographs will be published here as formal reporting workflows are finalised.",
    ],
    image: "/images/water-project.jpg",
    imageAlt: "Illustrative water distribution artwork — verified RSII photography pending",
    isPlaceholder: true,
    featuredRank: 2,
  },
  {
    slug: "online-islamic-sessions-ongoing",
    category: "Programme Updates",
    dateLabel: "Ongoing Programme",
    headline: "Online Islamic Sessions & Workshops Open for Community Enquiries",
    preview:
      "Sample programme update illustrating how session schedules and educational highlights will be shared.",
    body: [
      "RSII's Online Islamic Sessions & Workshops remain active under the Islamic Education pillar.",
      "Confirmed timetables and verified announcements will be posted in this section once approved.",
    ],
    image: "/images/pillar-education.jpg",
    imageAlt: "Illustrative study scene artwork — verified RSII photography pending",
    isPlaceholder: true,
    featuredRank: 3,
  },
  {
    slug: "leadership-programme-planning-stage",
    category: "Programme Updates",
    dateLabel: "Planned Initiative",
    headline: "Youth Leadership Programme Framework Under Development",
    preview:
      "Preview card explaining the planning status of RSII's youth development initiative prior to formal launch.",
    body: [
      "The Leadership Programme, together with Teen Sessions and Youth Circle activities, is currently in the planning stage.",
      "Interested participants and volunteers can submit an expression of interest on the Get Involved page.",
    ],
    image: "/images/pillar-youth.jpg",
    imageAlt: "Illustrative youth mentorship artwork",
    isPlaceholder: true,
  },
  {
    slug: "ramadan-preparation-transparency-framework",
    category: "Events",
    dateLabel: "Planned — Subject to Confirmation",
    headline: "Preparing Accountability Frameworks for Ramadan Community Projects",
    preview:
      "Sample update slot showing how seasonal project preparations and post-distribution summaries will be communicated.",
    body: [
      "RSII is establishing structured donation and expenditure registers to support transparent reconciliation with Selar transactions for Ramadan projects.",
      "Confirmed project details and verified schedules will be published once approved by the Founder and governing body.",
    ],
    image: "/images/pillar-humanitarian.jpg",
    imageAlt: "Illustrative community relief preparation artwork",
    isPlaceholder: true,
  },
  {
    slug: "editorial-review-standards-reflections",
    category: "Articles & Reflections",
    dateLabel: "Editorial Standard",
    headline: "Introducing Scholar-Reviewed Islamic Reflections on Our Platform",
    preview:
      "Sample item highlighting RSII's commitment to accuracy and review for all published religious reflections.",
    body: [
      "All religious content published under Media & Reflections undergoes review by the Founder and a designated Islamic scholar or qualified reviewer before release.",
    ],
    image: "/images/pillar-education.jpg",
    imageAlt: "Illustrative Islamic reflection artwork",
    isPlaceholder: true,
  },
];

// Mood-board 6 values (Section 5.5) — note on Strategic Plan 5 values included transparently on About page
export const MOOD_BOARD_VALUES: ValueItem[] = [
  {
    english: "Sincerity",
    arabic: "إخلاص",
    transliteration: "Ikhlāṣ",
    summary: "Purifying our intentions so every effort is rooted in devotion and honesty.",
    iconKey: "sincerity",
  },
  {
    english: "Trust",
    arabic: "أمانة",
    transliteration: "Amānah",
    summary: "Honouring every responsibility, resource, and confidence entrusted to us.",
    iconKey: "trust",
  },
  {
    english: "Compassion",
    arabic: "رحمة",
    transliteration: "Raḥmah",
    summary: "Serving people with warmth, empathy, mercy, and respect for dignity.",
    iconKey: "compassion",
  },
  {
    english: "Service",
    arabic: "عبادة",
    transliteration: "‘Ibādah",
    summary: "Treating sincere service to humanity as an expression of faith and worship.",
    iconKey: "service",
  },
  {
    english: "Excellence",
    arabic: "إحسان",
    transliteration: "Iḥsān",
    summary: "Striving for thoroughness, integrity, and care in every programme we deliver.",
    iconKey: "excellence",
  },
  {
    english: "Community",
    arabic: "أمة",
    transliteration: "Ummah",
    summary: "Strengthening bonds of mutual support, inclusion, and shared responsibility.",
    iconKey: "community",
  },
];

export const VOLUNTEER_DEPARTMENTS = [
  {
    name: "Administration & Coordination",
    description:
      "Supporting organisational records, scheduling, internal coordination, and clear administrative follow-through.",
  },
  {
    name: "Content & Communications",
    description:
      "Assisting with approved communications, editorial formatting, design support, and community outreach messaging.",
  },
  {
    name: "Programmes & Events",
    description:
      "Helping organise online learning sessions, workshops, and future youth development gatherings.",
  },
  {
    name: "Community Projects",
    description:
      "Supporting practical on-the-ground initiatives such as the Friday Water Project and planned seasonal relief drives.",
  },
] as const;

export const PARTNERSHIP_CATEGORIES = [
  "Islamic organisations and institutions",
  "Educational institutions",
  "Community organisations and NGOs",
  "Businesses and corporate organisations",
  "Individuals",
] as const;

export const ENQUIRY_CATEGORIES = [
  "General Enquiries",
  "Programme Enquiries",
  "Volunteering",
  "Partnerships",
  "Donations & Project Support",
  "Media & Communications",
] as const;

export interface DonationProjectOption {
  id: string;
  title: string;
  type: "General" | "Project-Specific";
  statusNote: string;
  description: string;
  selarConfigured: boolean;
  selarUrl: string | null;
}

export const DONATION_OPTIONS: DonationProjectOption[] = [
  {
    id: "general",
    title: "General Donation",
    type: "General",
    statusNote: "Supports RSII's wider charitable objectives",
    description:
      "Directed towards Islamic education, youth development, and practical community service according to approved organisational priorities.",
    selarConfigured: false,
    selarUrl: null,
  },
  {
    id: "friday-water-project",
    title: "Friday Water Project",
    type: "Project-Specific",
    statusNote: "Active weekly project — restricted designation",
    description:
      "Supports ongoing weekly clean drinking water distribution in local community spaces.",
    selarConfigured: false,
    selarUrl: null,
  },
  {
    id: "ramadan-water-distribution",
    title: "Ramadan Water Distribution",
    type: "Project-Specific",
    statusNote: "Planned Ramadan project — subject to final confirmation",
    description:
      "Intended to provide drinking water during Ramadan community activities once project budgets and Selar links are confirmed.",
    selarConfigured: false,
    selarUrl: null,
  },
  {
    id: "ramadan-dates-distribution",
    title: "Ramadan Dates Distribution",
    type: "Project-Specific",
    statusNote: "Planned Ramadan project — subject to final confirmation",
    description:
      "Intended to support dates distribution during Ramadan once procurement estimates and checkout links are approved.",
    selarConfigured: false,
    selarUrl: null,
  },
  {
    id: "ramadan-food-support",
    title: "Ramadan Food Support",
    type: "Project-Specific",
    statusNote: "Planned Ramadan project — subject to final confirmation",
    description:
      "Intended to provide essential Ramadan food packs for households once budgets and distribution plans are finalised.",
    selarConfigured: false,
    selarUrl: null,
  },
];
