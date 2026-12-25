import type { IconName } from "./types";

// ALL text and content shown on the website lives in this file: edit here, not in components.
// Headings are split as { title, emphasis }: `emphasis` is the italic second line.
// Dates, registration URLs, prizes and 2027-specific rules are intentionally marked TBA
// until the organisers publish the official details.

export const meta = {
  title: "Weekend of Code 10.0 | The Wizarding Edition",
  description:
    "A new chapter of Weekend of Code by Computer Coding Club, MNNIT Allahabad. Enter the arena, build boldly, and make a little magic.",
  keywords: ["Weekend of Code", "WOC", "MNNIT", "hackathon", "coding", "Computer Coding Club"],
  ogTitle: "Weekend of Code 10.0",
  ogDescription: "The Wizarding Edition — your next chapter begins here.",
};

export const brand = {
  name: "Weekend of Code",
  navShort: "WOC",
  navTagline: "10.0 · MNNIT",
  navCta: "Get the invitation",
  // Screen-reader labels
  navLabel: "Main navigation",
  menuOpen: "Open menu",
  menuClose: "Close menu",
};

export const hero = {
  kicker: "COMPUTER CODING CLUB PRESENTS",
  edition: "THE WIZARDING EDITION",
  year: "2027",
  titleTop: "WEEKEND",
  titleBottom: "OF CODE",
  version: "10.0",
  taglineLine1: "A little curiosity. A lot of courage.",
  taglineStrong: "And a world of things to create.",
  primaryCta: { label: "Enter the great hall", href: "#register" },
  secondaryCta: { label: "Discover the story", href: "#story" },
  bottomNote: "ALL GREAT THINGS BEGIN WITH A QUESTION",
  coordinates: { label: "25.493553° N, 81.862371° E", href: "https://www.google.com/maps?q=25.493553,81.862371" },
  sideNotePlace: "MNNIT ALLAHABAD",
  sideNoteCountry: "INDIA",
};

export const story = {
  eyebrow: "A NOTE FROM THE HEADMASTER",
  title: "The magic is",
  emphasis: "in the making.",
  lead: "Every great journey begins with a blank page — and the courage to write the first line.",
  body: "Weekend of Code is a celebration of the makers, thinkers, and tinkerers who believe technology can shape a better tomorrow. Across challenges in code, product building, and intelligent systems, WOC invites you to learn deeply, build fearlessly, and discover what you are capable of.",
  signatureMark: "W",
  signatureName: "Computer Coding Club",
  signaturePlace: "MNNIT Allahabad",
  bookTitle: "ARS",
  bookTitleItalic: "CREANDI",
  bookSubtitle: "THE ART OF MAKING",
  artCaptionLeft: "VOL. X",
  artCaptionRight: "THE ART OF POSSIBILITY",
  pillars: [
    {
      icon: "book",
      title: "Learn by doing",
      text: "Go beyond tutorials. Explore unfamiliar ideas, make mistakes, and leave with skills you can carry forward.",
    },
    {
      icon: "compass",
      title: "Find your people",
      text: "Meet fellow builders, problem-solvers, and curious minds who make the journey worth taking.",
    },
    {
      icon: "feather",
      title: "Make it matter",
      text: "Turn imagination into something tangible. The best ideas are the ones you bring to life.",
    },
  ] as { icon: IconName; title: string; text: string }[],
};

export const challengesSection = {
  eyebrow: "CHOOSE YOUR QUEST",
  title: "Three paths.",
  emphasis: "One extraordinary journey.",
  description: "Different disciplines. Different ways to shine. Find the challenge that calls to you.",
  cardLabel: "CHALLENGE",
  footnote: "DevJam is for first-years; CodeStart and Turing’s Playground are for first- and second-years.",
};

export const journeySection = {
  eyebrow: "THE PROPHECY",
  title: "Every legend has",
  emphasis: "a beginning.",
  description: "Your journey through WOC 10.0, from the first invitation to the final reveal.",
  noteBefore: "The calendar is being written.",
  noteBold: "Follow our official channels",
  noteAfter: "for confirmed dates and announcements.",
};

export const trial = {
  eyebrow: "THE MEMORY DUEL",
  title: "Test your",
  emphasis: "spellcraft.",
  description: "Each round adds one rune. How long can you hold the spell?",
  status: {
    idle: "Watch the runes glow, then repeat the spell.",
    watch: "Watch closely…",
    cast: "Your turn. Cast the spell.",
    // {rank} is replaced with the player's rank.
    over: "The spell broke. You earned the rank of {rank}.",
  },
  scoreLabels: { round: "Round", best: "Best", rank: "Rank" },
  startButton: "Begin the duel",
  retryButton: "Try again",
  runes: [
    { name: "Flame", icon: "cauldron", color: "#c4553f", tone: 262 },
    { name: "Quill", icon: "feather", color: "#c7a56a", tone: 330 },
    { name: "Vision", icon: "orb", color: "#9a8bb8", tone: 392 },
    { name: "Wisdom", icon: "book", color: "#7f9b83", tone: 523 },
  ] as { name: string; icon: IconName; color: string; tone: number }[],
  // [minimum score, rank name]
  ranks: [[0, "Novice"], [3, "Apprentice"], [6, "Spellcaster"], [10, "Archmage"]] as [number, string][],
};

export const teamSection = {
  eyebrow: "THE FACULTY",
  title: "The people",
  emphasis: "behind the magic.",
  description: "The organisers who keep the candles lit.",
};

export const rulesSection = {
  eyebrow: "THE HOUSE RULES",
  title: "Read this",
  emphasis: "before you enter.",
  rules: [
    { icon: "book", title: "Enrolled students", text: "DevJam is for first years. CodeStart and Turing’s Playground are for first and second years." },
    { icon: "star", title: "Free to enter", text: "There is no fee, but registration on the official platform is mandatory." },
    { icon: "duel", title: "Enter more than one", text: "Join every challenge you are eligible for, and plan your time across them." },
    { icon: "compass", title: "Finals on campus", text: "The opening ceremony is online. Final evaluations and prizes are at MNNIT Allahabad." },
  ] as { icon: IconName; title: string; text: string }[],
};

export const patrons = {
  eyebrow: "HONOURED GUESTS",
  title: "Seats at",
  emphasis: "the high table.",
  description: "Our speaker and sponsors will be revealed soon.",
  slots: ["Guest speaker", "Title patron", "Platform partner"],
  slotStatus: "To be announced",
};

export const faqSection = {
  eyebrow: "A FEW THINGS TO KNOW",
  title: "Curious minds",
  emphasis: "ask good questions.",
  description: "A quick guide before you step through the door.",
};

export const invitation = {
  eyebrow: "THE OWL POST",
  title: "Your next chapter",
  emphasis: "is waiting.",
  text: "Registrations and the official WOC 10.0 rulebook will be announced soon. Keep an eye on the skies.",
  button: "Registration opens soon",
};

export const footer = {
  brandName: "WEEKEND OF CODE",
  brandTagline: "10.0 · THE WIZARDING EDITION",
  creditLine1: "Made with curiosity & a little bit of magic",
  creditLine2: "by Computer Coding Club, MNNIT Allahabad.",
  copyright: "© 2027 COMPUTER CODING CLUB, MNNIT",
  backToTop: "BACK TO THE TOP ↑",
};

export const socials: { label: string; href: string; icon: IconName }[] = [
  { label: "LinkedIn", href: "https://www.linkedin.com/company/computer-coding-club-mnnit/", icon: "linkedin" },
  { label: "Instagram", href: "https://www.instagram.com/weekend.of.code.mnnit/", icon: "instagram" },
  { label: "GitHub", href: "https://github.com/CC-MNNIT/", icon: "github" },
  { label: "Discord", href: "https://discord.com/invite/kdmEqqGjgC", icon: "discord" },
];
export const navigation = [
  { label: "The Story", href: "#story" },
  { label: "Challenges", href: "#challenges" },
  { label: "The Journey", href: "#journey" },
  { label: "The Duel", href: "#trial" },
  { label: "Team", href: "#team" },
  { label: "FAQ", href: "#faq" },
];

export const challenges: { number: string; name: string; house: string; type: string; description: string; detail: string; accent: string; icon: IconName }[] = [
  {
    number: "01",
    name: "CodeStart",
    house: "The Sorting Hall",
    type: "Competitive programming",
    description:
      "Sharpen your logic, master the clock, and turn difficult problems into elegant solutions.",
    detail: "1st & 2nd year · Current students",
    accent: "#c69a55",
    icon: "duel",
  },
  {
    number: "02",
    name: "DevJam",
    house: "The Room of Requirement",
    type: "Product & development",
    description:
      "Find a problem worth solving. Design, build, and present something people would love to use.",
    detail: "1st year only · Current students",
    accent: "#7f9b83",
    icon: "cauldron",
  },
  {
    number: "03",
    name: "Turing's Playground",
    house: "The Restricted Section",
    type: "AI & machine learning",
    description:
      "Experiment with intelligent systems, explore the unknown, and bring ambitious ideas to life.",
    detail: "1st & 2nd year · Current students",
    accent: "#9a8bb8",
    icon: "orb",
  },
];

export const journey = [
  {
    step: "I",
    title: "The Invitation",
    description: "Registration opens and the call goes out to curious minds.",
    date: "Date to be announced",
  },
  {
    step: "II",
    title: "The First Trial",
    description:
      "Kick off the season with the opening ceremony and the first challenge.",
    date: "Date to be announced",
  },
  {
    step: "III",
    title: "The Making",
    description:
      "Teams learn, experiment, build, and turn early sparks into working ideas.",
    date: "Date to be announced",
  },
  {
    step: "IV",
    title: "The Final Chapter",
    description:
      "Present your work, celebrate the craft, and meet the people behind the magic.",
    date: "Date to be announced",
  },
];

export const faqs = [
  {
    question: "What is Weekend of Code?",
    answer:
      "Weekend of Code is MNNIT Allahabad's flagship coding event, hosted by the Computer Coding Club. It features three challenges: DevJam (development for first-year students), CodeStart (competitive programming), and Turing's Playground (AI/ML).",
  },
  {
    question: "Who can participate?",
    answer:
      "DevJam is exclusively for first-year students. CodeStart and Turing's Playground are open to first- and second-year students. All participants must be currently enrolled in an educational institution.",
  },
  {
    question: "Is there a registration fee?",
    answer:
      "No. Participation in Weekend of Code is completely free. Registration is mandatory through the official registration platform.",
  },
  {
    question: "Can I participate in more than one challenge?",
    answer:
      "Yes. You can register for multiple challenges — CodeStart, DevJam and Turing's Playground — based on your eligibility. Make sure you can manage the timelines effectively.",
  },
  {
    question: "Will the event be online or offline?",
    answer:
      "Weekend of Code includes both online and offline components. The inaugural ceremony will be online, while final evaluations and prize distribution will be conducted offline at MNNIT Allahabad.",
  },
  {
    question: "What are the prizes?",
    answer:
      "Winners will receive prizes, certificates and recognition. Detailed prize information will be announced by the organisers. Top performers may also receive mentorship opportunities.",
  },
  {
    question: "Will mentorship be available?",
    answer:
      "Yes. Experienced mentors will guide participants throughout the development period for DevJam and Turing's Playground. Mentor details will be announced separately.",
  },
  {
    question: "How do I stay updated?",
    answer:
      "Follow Weekend of Code and the Computer Coding Club on LinkedIn, Instagram and Discord. Important announcements and deadlines will also be shared on this website.",
  },
];

// Carried over from the WOC26 repo. Update to this year's team before launch.
export const team: { name: string; linkedin?: string; instagram?: string }[] = [
  {
    "name": "Shourya Mishra",
    "linkedin": "https://www.linkedin.com/in/shourya-mishra-33482227b/",
    "instagram": "https://www.instagram.com/shouryamishra07/"
  },
  {
    "name": "Sakshi Patil",
    "linkedin": "http://www.linkedin.com/in/sakshi--patil",
    "instagram": "https://www.instagram.com/sakshipatil_1111/"
  },
  {
    "name": "Samudraneel Sarkar",
    "linkedin": "https://in.linkedin.com/in/samudraneel-sarkar",
    "instagram": "https://www.instagram.com/samudraneel05/"
  },
  {
    "name": "Shubhranshu Mishra",
    "linkedin": "https://www.linkedin.com/in/shubhranshu-mishra-092311256/",
    "instagram": "https://www.instagram.com/shubhranshu_1718/"
  },
  {
    "name": "Prakhar Garg",
    "linkedin": "https://www.linkedin.com/in/prakhar-garg-251659282/",
    "instagram": "https://www.instagram.com/prakhar_garg1405/"
  },
  {
    "name": "Arjun Gaur",
    "linkedin": "https://www.linkedin.com/in/arj0n-g0d/"
  },
  {
    "name": "Rishi Prasad Sulakhe",
    "linkedin": "https://www.linkedin.com/in/rishiprasadsulakhe/",
    "instagram": "https://www.instagram.com/rishi.sulakhe/"
  },
  {
    "name": "Ayush Tiwari",
    "linkedin": "https://www.linkedin.com/in/ayush-tiwari-84a823281",
    "instagram": "https://www.instagram.com/ayushtiwari5071/"
  },
  {
    "name": "Harshit K. Jayaswal",
    "linkedin": "https://www.linkedin.com/in/kharshit801/",
    "instagram": "https://www.instagram.com/harshitk.jayaswal/"
  },
  {
    "name": "Parth Panchiwala",
    "linkedin": "https://www.linkedin.com/in/parth-panchiwala-09366522b/",
    "instagram": "https://www.instagram.com/parth.panchi/"
  },
  {
    "name": "Naman Agarwal",
    "linkedin": "https://www.linkedin.com/in/naman-agarwal-a79b44286/",
    "instagram": "https://www.instagram.com/imnaman0905/"
  },
  {
    "name": "Abhay Sachan",
    "linkedin": "https://www.linkedin.com/in/abhaysachan01",
    "instagram": "https://www.instagram.com/abhaysachan01/"
  },
  {
    "name": "Surya Pratap Singh",
    "linkedin": "https://www.linkedin.com/in/surya-pratap-singh-652473313/",
    "instagram": "https://www.instagram.com/surya_pratap_singh999/"
  },
  {
    "name": "Himanshu Kumar",
    "linkedin": "https://www.linkedin.com/in/himanshukumar46",
    "instagram": "https://www.instagram.com/himanshu_222_._"
  },
  {
    "name": "Shanu Kumawat",
    "linkedin": "https://www.linkedin.com/in/shanukumawat/",
    "instagram": "https://www.instagram.com/shanu.kumawat01/"
  },
  {
    "name": "Uditansh Srivastava",
    "linkedin": "https://www.linkedin.com/in/uditansh-srivastava/",
    "instagram": "https://www.instagram.com/uditansh2509/"
  }
];
