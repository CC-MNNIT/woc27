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
