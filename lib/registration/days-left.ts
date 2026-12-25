import { registerSection } from "../../data/site.ts";
import { fill } from "./rules.ts";

/** How long until registration opens, in words: "Opens in five days", "Opens tomorrow". */
export function daysLeft(days: number) {
  const { opens } = registerSection;
  if (days < 1) return opens.today;
  return days === 1 ? opens.tomorrow : fill(opens.days, { days: opens.words[days - 2] ?? days });
}
