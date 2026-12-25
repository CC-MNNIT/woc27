import type { EventId, EventInfo, FaqItem, IconName, Speaker, Sponsor, TeamMember, TimelineStop } from "./types";

// ALL text and content shown on the website lives in this file: edit here, not in components.
// The one exception, planned in docs/03-features.md, is long lists: the problem statements and the results.
// Lines marked "draft" are suggestions the club can change.

export const meta = {
  url: "https://woc27.ambitiousrock-81178c28.centralindia.azurecontainerapps.io", // change it if the site gets its own address
  title: "Weekend of Code 10.0 | Computer Coding Club, MNNIT Allahabad",
  description:
    "Three events for first and second-year students of MNNIT Allahabad: DevJam, CodeStart and Turing's Playground. Registration closes on 13 January 2027.",
  keywords: ["Weekend of Code", "WOC", "WOC 10.0", "MNNIT", "Computer Coding Club", "DevJam", "CodeStart", "Turing's Playground"],
  ogTitle: "Weekend of Code 10.0",
  ogDescription: "Some spells compile. Registration closes on 13 January 2027.",
};

export const brand = {
  name: "Weekend of Code",
  short: "WOC 10.0",
  tagline: "Some spells compile.",
  club: "Computer Coding Club",
  place: "MNNIT Allahabad",
};

export const menu = {
  links: [
    { label: "Events", href: "/#events" },
    { label: "Timeline", href: "/#timeline" },
    { label: "Speaker", href: "/#speaker" },
    { label: "Team", href: "/#team" },
    { label: "Sponsors", href: "/#sponsors" },
    { label: "FAQ", href: "/#faq" },
    { label: "Leaderboard", href: "/leaderboard" },
  ],
  register: { label: "Register", href: "/#register" },
  // Screen-reader labels
  label: "Main menu",
  open: "Open menu",
  close: "Close menu",
  sound: "Sound",
  skipToContent: "Skip to content",
};

// Draft
export const letter = {
  greeting: "Dear coder,",
  lines: ["The candles are lit and the castle gate is open.", "Come with an idea, or come to find one."],
  facts: "Registration closes on 13 January at 5\u00a0PM. MNNIT Allahabad.",
  prompt: "Break the seal",
  skip: "Skip",
};

export const castle = {
  title: "Weekend of Code",
  edition: "10.0",
  tagline: brand.tagline,
  dates: "Registration closes on 13 January at 5\u00a0PM",
  place: "MNNIT Allahabad",
  register: { label: "Register", href: "/#register" },
  placesLabel: "Lit rooms of the castle",
  // The lit places in the painting. `at` is where its windows are: x, y, width, height in painting units.
  // `pane` is the middle of the window you fly through, from the left top corner of `at`.
  places: [
    { room: "devjam", label: "DevJam, the workshop", pane: [83, 176], at: { wide: [1622, 556, 172, 236], tall: [1494, 556, 172, 236] } },
    { room: "codestart", label: "CodeStart, the duelling hall", pane: [52, 126], at: { wide: [1088, 396, 186, 190], tall: [1088, 396, 186, 190] } },
    { room: "turing", label: "Turing's Playground, the library", pane: [65, 166], at: { wide: [1262, 62, 130, 206], tall: [1262, 62, 130, 206] } },
  ],
};

export const eventsSection = {
  title: "Three rooms are lit", // draft
  labels: { who: "Who can join", size: "Team size", dates: "Dates", register: "Register" },
};

export const rooms = {
  label: "Ways out of this room",
  back: "Back to the castle",
  book: { label: "Read the problem statements", href: "/ps" },
};

export const events: EventInfo[] = [
  {
    id: "devjam",
    name: "DevJam",
    room: "The workshop",
    description:
      "A development-focused event exclusively for first-year students. Channel your creativity to build impactful projects and learn new technologies.",
    years: [1],
    who: "1st year only",
    team: { min: 2, max: 4 },
    size: "2 to 4",
    dates: "Development from 14 January, 9\u00a0AM, to 23 January. Final evaluation on 24 and 25 January.",
  },
  {
    id: "codestart",
    name: "CodeStart",
    room: "The duelling hall",
    description:
      "A competitive coding competition open to both first and second-year students. Test your algorithmic skills and problem-solving abilities.",
    years: [1, 2],
    who: "1st and 2nd year",
    team: { min: 1, max: 3 },
    size: "1 to 3",
    dates: "Contest on Codeforces, 13 January, 8\u00a0PM.",
  },
  {
    id: "turing",
    name: "Turing's Playground",
    room: "The library",
    description:
      "An AI/ML-focused event for first and second-year students. Explore artificial intelligence and machine learning through innovative projects.",
    years: [1, 2],
    who: "1st and 2nd year",
    team: { min: 2, max: 4 },
    size: "2 to 4",
    dates: "Development from 14 January, 9\u00a0AM, to 23 January. Final evaluation on 24 and 25 January.",
  },
];

export const timelineSection = {
  title: "The road through January", // draft
  // One line under the title. The first is for browsers without JavaScript; the others depend on today's date in India.
  story: "Follow the road from the gate to the castle.", // draft
  waiting: "The lantern waits at the gate until {date}.", // draft
  today: "The lantern stands at today, {date}.", // draft
  arrived: "The lantern has reached the castle.", // draft
};

// `when` is what people read. `date` is the same moment for the map, in India time: the day, and "T17:00" for 5 PM.
// The map has room for 6 to 10 stops, in order. A `note` is written along the road instead of being a place.
export const timeline: TimelineStop[] = [
  { date: "2027-01-12T19:00", when: "12 January, 7 PM, online", title: "Inaugural ceremony" },
  { date: "2027-01-13T17:00", when: "13 January, 5 PM", title: "Registration closes", note: true },
  { date: "2027-01-13T20:00", when: "13 January, 8 PM", title: "CodeStart contest" },
  { date: "2027-01-14T09:00", when: "14 January, 9 AM", title: "Development period starts" },
  { date: "2027-01-17", when: "17 January", title: "Mentors announced" },
  { date: "2027-01-19", when: "19 January", title: "Mid evaluation" },
  { date: "2027-01-24", when: "24 and 25 January, on campus", title: "Final evaluation" },
];

// ---- Speaker, team and sponsors ----
// Until a list is filled in, its section shows the `soon` words. Add only what the club has confirmed.

// The words around the names. {name} and {site} are filled in by the page. Draft
export const people = {
  photo: "Portrait of {name}", // read out by screen readers
  link: "{name} on {site}", // read out by screen readers
  sites: { linkedin: "LinkedIn", instagram: "Instagram", github: "GitHub" },
  open: "See {name} up close", // read out by screen readers
  close: "Hang the portrait back", // the button beside an opened portrait
};

export const speakerSection = {
  label: "Our speaker", // draft
  unknown: "To be announced", // the name while `speaker` below is null
};

// HOW TO ADD THE SPEAKER: replace `null` with
//   {
//     name: "Full Name",
//     role: "What they do, and where",
//     about: ["One or two sentences.", "Each line in quotes becomes a paragraph. Two or three are enough."],
//     photo: "full-name.webp",
//     links: [{ label: "LinkedIn", href: "https://..." }],
//   }
// Photo: only if the speaker agrees to it being public. See "HOW TO ADD A PHOTO" below. No photo? Leave the line out.
// A cloth slides off the frame as people scroll. While this is `null`, or without a photo, a painted candle hangs behind it.
// Links: only the ones they gave you. No links? Write `links: []`.
export const speaker: Speaker | null = null;

export const teamSection = {
  title: "The portrait stair", // draft
  intro: "The Computer Coding Club members who run Weekend of Code 10.0.", // draft
  placeholder: "Team member", // under every frame while the list below is empty, with the club's own LinkedIn and Instagram
};

// HOW TO ADD THE TEAM: one line per person, in the order they should hang.
//   { name: "Full Name", photo: "full-name.webp", linkedin: "https://...", instagram: "https://...", github: "https://..." },
// The placeholder frames disappear as soon as the first person is here.
// Only `name` is needed. Leave out every link a person has not given you; don't look it up for them.
//
// HOW TO ADD A PHOTO
// 1. Ask the person. This repo and the site are public, so use a photo only if they agree.
// 2. Run `node art/people/photo.mjs ~/Downloads/photo.jpg full-name`. It cuts the photo to shape, makes it small,
//    removes hidden details such as the place it was taken, and saves public/people/full-name.webp.
//    For the speaker, add the word speaker at the end: `node art/people/photo.mjs ~/Downloads/photo.jpg full-name speaker`.
//    That saves three pictures (an ink sketch, a watercolour and the photo). Commit all three.
// 3. Write `photo: "full-name.webp"` in the person's line. The page adds the ink-wash colours itself.
// No photo, or not sure? Leave `photo` out, and a painted candle hangs in the frame.
export const team: TeamMember[] = [];

export const sponsorsSection = {
  title: "The lamplit street", // draft
  intro: "The sponsors who keep the lamps burning.", // draft
  soon: "Coming soon", // on the empty shop signs
};

// HOW TO ADD A SPONSOR: one line each, the biggest first. The first one gets the biggest house. Up to 10 look good.
//   { name: "Company Name", tier: "Gold sponsor", logo: "company-name.svg", href: "https://..." },
// Logo: put the file the sponsor sent in public/sponsors/. SVG is best; otherwise a PNG or WebP about 600 pixels wide,
// under 40 KB. It hangs on a light board (grey at first, then cream when its lamp is lit), so ask for the
// version made for light backgrounds. A wide logo fills the board best. Never redraw or recolour it.
// Tier: keep it under about 20 letters. Add this year's sponsors only.
export const sponsors: Sponsor[] = [];

export const faqSection = {
  title: "Owl post", // draft
  intro: "Answers to common questions. Break a seal to read one.", // draft
  // The last letter. It shows `answer` and the links from `contacts` below, or `soon` while `contacts` is empty.
  last: {
    question: "Didn't find your answer?",
    answer: "Ask us, and an organiser will reply.", // draft
    soon: "Soon you will be able to ask an organiser. The contact is coming, and it will be in this letter.", // draft
  },
};

// HOW TO ADD A CONTACT FOR QUESTIONS: one line each, between the square brackets. One is enough.
//   { label: "WhatsApp group", href: "https://chat.whatsapp.com/..." },
//   { label: "Email the organisers", href: "mailto:name@example.com" },
//   { label: "Message an organiser", href: "https://wa.me/91..." },
// `label` is what people read and click. `href` is where it goes: for one person's WhatsApp, write 91 and then the
// 10-digit number, with no spaces.
// This repo and the site are public. Add someone's number or email only if they agree to it.
export const contacts: { label: string; href: string }[] = [];

export const faqs: FaqItem[] = [
  {
    question: "What is Weekend of Code?",
    answer:
      "Weekend of Code is MNNIT Allahabad's flagship coding event, run by the Computer Coding Club. It has three events: DevJam (development), CodeStart (competitive programming) and Turing's Playground (AI/ML).",
  },
  {
    question: "Who can participate?",
    answer:
      "Only students of MNNIT Allahabad. DevJam is for 1st years. CodeStart and Turing's Playground are for 1st and 2nd years. You register with your college email.",
  },
  {
    question: "How big can a team be?",
    answer: "DevJam: 2 to 4 members. CodeStart: 1 to 3. Turing's Playground: 2 to 4. The leader counts as a member.",
  },
  {
    question: "Is there a registration fee?",
    answer: "No, it is free. You still have to register, before 13 January, 5\u00a0PM.",
  },
  {
    question: "Can I join more than one event?",
    answer: "Yes, every event your year can join. You can only be in one team for each event.",
  },
  {
    question: "Is it online or on campus?",
    answer:
      "Both. The inaugural ceremony is online. The final evaluation is on campus, on 24 and 25 January.",
  },
  {
    question: "Where is the CodeStart contest held?",
    answer: "On Codeforces, on 13 January at 8\u00a0PM. Every member needs a Codeforces handle to register.",
  },
  {
    question: "Where are the problem statements?",
    answer:
      "On the Problem Statements page. They are only for Turing's Playground. Choose one before you register, because the form asks for its number.",
  },
  {
    question: "Will there be mentors?",
    answer: "Yes, for DevJam and Turing's Playground. They are announced on 17 January.",
  },
  {
    question: "What are the prizes?",
    answer: "Prizes, certificates and recognition for the winners. The organisers will announce the details.",
  },
  {
    question: "I made a mistake in my registration. How do I fix it?",
    answer: "Contact an organiser and tell them your team ID. You can't edit a registration yourself.",
  },
  {
    question: "How do I stay updated?",
    answer: "Follow us on LinkedIn, Instagram and Discord. The links are at the bottom of this page.",
  },
];

// Words in {braces} are filled in by the form. Keep them when you change a sentence.
export const registerSection = {
  title: "Sign the admission book", // draft
  seal: "Click the seal to open the book.",
  closes: "Registration closes on 13 January at 5\u00a0PM, for all three events.",
  closesToday: "Registration closes today at 5\u00a0PM, for all three events.",
  closed: "Registration is closed. It ended on 13 January 2027 at 5\u00a0PM.",
  noScript: "The form needs JavaScript. Turn it on and reload this page.",

  // The left page of the book, and the line above each step on a phone
  progress: "Step {step} of {total}",
  stepsLabel: "Steps",
  edit: "Edit",
  steps: {
    leader: "Leader",
    event: "Event",
    team: "Team",
    question: { codestart: "Codeforces handles", turing: "Problem statement", none: "Event question" },
    check: "Check and sign",
  },

  buttons: {
    next: "Next",
    back: "Back",
    toCheck: "Back to check",
    submit: "Submit",
    submitting: "Submitting…",
    another: "Register for another event",
  },

  fields: {
    name: { label: "Full name" },
    collegeEmail: { label: "College email", hint: "name.20260000@mnnit.ac.in" },
    personalEmail: { label: "Personal email" },
    phone: { label: "WhatsApp number", hint: "10 digits" },
    year: { label: "Year", options: { 1: "1st year", 2: "2nd year" } },
    codeforces: { label: "Codeforces handle of {name}" },
    teamName: { label: "Team name" },
    psNumber: { label: "PS number", hint: "For PS 03, type 3" },
  },

  leader: { intro: "The leader is the person we contact first." },
  event: { legend: "Pick one event", members: "{who}, {size} members", chosen: "You are registering for {event}." },
  team: {
    intro: "{event} teams have {size} members, counting the leader.",
    teammate: "Teammate {number}",
    add: "Add teammate",
    remove: "Remove",
    removeLabel: "Remove teammate {number}",
  },
  question: {
    codestart: "The contest is on Codeforces, so every member needs a handle.",
    turing: "Choose a problem statement first, then type its number here.",
    readPs: { label: "Read the problem statements", href: "/ps" },
    psFound: "PS {number}: {title}",
    psShort: "PS {number}",
  },
  check: {
    intro: "Read everything once more. You can't edit it after you submit.",
    privacy: "We use these details only to run Weekend of Code and to contact your team.",
    handle: "Codeforces",
  },

  done: {
    title: "You are in the book", // draft
    idLabel: "Your team ID",
    note: "Take a screenshot of this page. You need the team ID if you contact an organiser.",
    window: "A new window is lit in the castle. That is your team.", // draft
    seeWindow: "See your window",
    whatsapp: "Join the WhatsApp group",
    // Empty links are not shown. Add them when we have them.
    whatsappLinks: { devjam: "", codestart: "", turing: "" } as Record<EventId, string>,
  },

  // Written under the castle at sunrise, for someone who registered in this browser
  castleNote: { one: "The lit window is your team.", many: "The lit windows are your teams." }, // draft

  errors: {
    name: "Type the full name.",
    collegeEmail: "Type the college email.",
    collegeEmailEnding: "This must be a college email that ends with @mnnit.ac.in.",
    personalEmail: "Type the personal email.",
    personalEmailForm: "This is not a full email address.",
    personalEmailSame: "Use a different email from the college one.",
    phone: "Type the WhatsApp number.",
    phoneForm: "This must be a 10-digit Indian mobile number.",
    year: "Choose the year.",
    yearNotAllowed: "{event} is for {who}.",
    event: "Pick an event.",
    eventNotAllowed: "{event} is for {who}, and you chose {year}. Pick another event.",
    teamName: "Type a team name.",
    teamSmall: "{event} needs at least {min} members. Add a teammate.",
    teamBig: "{event} allows at most {max} members. Remove a teammate.",
    psNumber: "Type the PS number.",
    psNumberUnknown: "There is no PS with this number.",
    codeforces: "Type the Codeforces handle.",
    codeforcesForm: "Use 3 to 24 letters, numbers, dots, _ or -.",
    repeatedEmail: "Another member of this team already has this email.",
    repeatedPhone: "Another member of this team already has this number.",
    repeatedHandle: "Another member of this team already has this handle.",
    tooLong: "This is too long.",
    // From the server
    teamNameTaken: "Another {event} team already has this name.",
    memberTaken: "{name} is already in a {event} team.",
    tooMany: "Too many tries. Wait 10 minutes, then press Submit again.",
    busy: "We could not save your team just now. Wait a minute, then press Submit again.",
    offline: "We could not reach the server. Check your internet, then press Submit again. It will not make two teams.",
  },
};

export const socials: { label: string; href: string; icon: IconName }[] = [
  { label: "LinkedIn", href: "https://www.linkedin.com/company/computer-coding-club-mnnit/", icon: "linkedin" },
  { label: "Instagram", href: "https://www.instagram.com/weekend.of.code.mnnit/", icon: "instagram" },
  { label: "GitHub", href: "https://github.com/CC-MNNIT/", icon: "github" },
  { label: "Discord", href: "https://discord.com/invite/kdmEqqGjgC", icon: "discord" },
];

// The password-protected page for organisers. Nothing here may point to it from the public pages.
export const organisersPage = {
  title: "Registrations",
  loading: "Loading…",
  login: {
    title: "Organisers",
    password: "Password",
    submit: "Log in",
    checking: "Checking…",
    wrong: "That password is not right.",
    blocked: "Too many wrong passwords. Try again in {minutes} min.",
    failed: "We couldn't check the password. Try again in a moment.",
  },
  logOut: "Log out",
  needLogin: "Log in first, at /organisers.",
  downloadExcel: "Download Excel, all events",
  downloadCsv: "Download CSV, {event}",
  events: "Events",
  search: "Search",
  searchHint: "Team name, team ID, member name, email or phone",
  teams: { one: "1 team", many: "{count} teams" },
  found: "{found} of {count} teams",
  empty: "No teams have registered yet.",
  noMatch: "No team in this event matches your search.",
  leader: "Leader",
  year: { 1: "1st year", 2: "2nd year" } as Record<number, string>,
  codeforces: "Codeforces",
  ps: "PS",
  registered: "Registered",
  // Download files
  fileName: "woc-registrations",
  sheet: {
    // In the order of the columns
    columns: {
      teamId: "Team ID",
      team: "Team name",
      event: "Event",
      leader: "Leader",
      name: "Name",
      collegeEmail: "College email",
      personalEmail: "Personal email",
      phone: "WhatsApp number",
      year: "Year",
      codeforces: "Codeforces handle",
      psNumber: "PS number",
      registered: "Registered (India time)",
    },
    yes: "Yes",
    no: "No",
  },
};

// The PS book. The problems themselves are in data/problems.ts.
export const psPage = {
  title: "Problem Statements",
  metaTitle: "Problem Statements | Weekend of Code 10.0",
  description: "The problem statements for Turing's Playground, the AI/ML event of Weekend of Code 10.0 at MNNIT Allahabad.",
  event: "For Turing's Playground",
  story: "One of these pages is meant for you.", // draft
  note: "Pick a problem and remember its number. The registration form asks for it.",
  contents: "Contents",
  // Headings on a PS page, in reading order
  parts: { body: "The problem", output: "Expected output", data: "Data", constraints: "Constraints", judging: "Judging" },
  nav: { label: "Turn the page", previous: "Previous", next: "Next", close: "Close" },
  missing: {
    title: "This page is missing", // draft
    text: "There is no problem statement with this number.",
    link: "See all problem statements",
  },
};

// Any address that doesn't exist
export const notFoundPage = {
  meta: { title: "Page not found | Weekend of Code 10.0" },
  title: "There is no room here", // draft
  text: "This page doesn't exist, or it has moved.",
  link: "Back to the castle",
};

export const leaderboardPage = {
  meta: {
    title: "Leaderboard | Weekend of Code 10.0",
    description: "Results of DevJam, CodeStart and Turing's Playground at Weekend of Code 10.0, MNNIT Allahabad.",
  },
  title: "Leaderboard",
  tabsLabel: "Events", // screen-reader label
  waiting: {
    title: "The hall is waiting",
    noResults: "has no results yet.", // follows the event's name
    finalEvaluation: `The final evaluation is on ${timeline[timeline.length - 1].when}.`,
  },
  results: "results", // follows the event's name
  topThree: "Top three", // screen-reader label
  places: ["First", "Second", "Third"],
  joint: ["Joint first", "Joint second", "Joint third"], // when teams share a place
  andMore: (count: number) => `and ${count} more`,
  columns: { rank: "Rank", team: "Team", score: "Score" },
  noScore: "No score",
  search: { label: "Find a team", none: "No team matches" },
  count: (shown: number, all: number) =>
    shown === all ? `${all} ${all === 1 ? "team" : "teams"}` : `${shown} of ${all} teams`,
};
