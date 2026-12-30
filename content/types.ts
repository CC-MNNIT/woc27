export type IconName = "menu" | "close" | "back" | "forward" | "sound" | "mute" | "linkedin" | "instagram" | "github" | "discord";

export type EventId = "devjam" | "codestart" | "turing";

export type Course = "btech" | "mca";

export type EventInfo = {
  id: EventId;
  name: string;
  room: string;
  description: string;
  /** Years that can join. The form and the server check against this. */
  years: (1 | 2)[];
  /** Courses that can join. The portal checks against this. */
  courses: Course[];
  /** Whether everyone in a team must be from the same year. */
  oneYear: boolean;
  who: string;
  /** Allowed number of members, counting the leader. */
  team: { min: number; max: number };
  size: string;
  dates: string;
  details: EventDetails;
};

/** The back of an event's parchment. An empty `rules` shows "announced soon"; leave out `schedule` or `marks` if there are none. */
export type EventDetails = {
  /** The small red line above the event's name */
  story: string;
  about: string[];
  schedule?: { when: string; what: string }[];
  marks?: { intro: string; items: string[] };
  rules: string[];
};

/** `note` stops are written along the path instead of being a place on the map. */
export type TimelineStop = { date?: string; when: string; title: string; note?: boolean };

export type FaqSubjectId = "general" | EventId | "registration";

export type FaqSubject = { id: FaqSubjectId; name: string; short?: string };

export type FaqItem = { subject: FaqSubjectId; question: string; answer: string };

/** Teams can share a rank. Leave `score` out if a team has none. */
export type RankedTeam = { rank: number; name: string; score?: number };

/** An event stays on "waiting", whatever is in `teams`, until its state is "published". */
export type EventResults = { state: "waiting" | "published"; teams: RankedTeam[] };

/** `photo` is a file in public/people/. Without one, the frame holds a painted candle. */
export type Speaker = { name: string; role: string; about: string[]; photo?: string; links: { label: string; href: string }[] };

export type TeamMember = { name: string; photo?: string; linkedin?: string; instagram?: string; github?: string };

/** `logo` is a file in public/sponsors/. The rest is explained in docs/07-sponsors.md. */
export type Sponsor = { name: string; place: "top" | "big" | "middle" | "small"; tag?: string; about: string; logo: string; href: string };
