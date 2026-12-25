export type IconName = "menu" | "close" | "sound" | "mute" | "linkedin" | "instagram" | "github" | "discord";

export type EventId = "devjam" | "codestart" | "turing";

export type EventInfo = {
  id: EventId;
  name: string;
  room: string;
  description: string;
  /** Years that can join. The form and the server check against this. */
  years: (1 | 2)[];
  who: string;
  /** Allowed number of members, counting the leader. */
  team: { min: number; max: number };
  size: string;
  dates: string;
};

/** `note` stops are written along the path instead of being a place on the map. */
export type TimelineStop = { date: string; when: string; title: string; note?: boolean };

export type FaqItem = { question: string; answer: string };

/** Teams can share a rank. Leave `score` out if a team has none. */
export type RankedTeam = { rank: number; name: string; score?: number };

/** An event stays on "waiting", whatever is in `teams`, until its state is "published". */
export type EventResults = { state: "waiting" | "published"; teams: RankedTeam[] };
