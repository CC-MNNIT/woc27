import { psPage } from "../content/problems-page.ts";

/** "PS 03": how a problem's number is written everywhere. */
export const psLabel = (number: number) => psPage.number.replace("{number}", String(number).padStart(2, "0"));

/** The problem that `/ps/<address>` opens, and the ones on either side of it. */
export function openAt<T extends { number: number }>(list: T[], address: string) {
  const at = list.findIndex((problem) => String(problem.number) === address);
  return at < 0 ? null : { problem: list[at], previous: list[at - 1], next: list[at + 1] };
}

/**
 * What a finger meant: a quick, mostly sideways stroke turns the page. Anything else is scrolling, or selecting text.
 * Distances in CSS pixels, time in milliseconds.
 */
export function swipe(dx: number, dy: number, time: number): "previous" | "next" | null {
  if (time > 600 || Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy) * 2) return null;
  return dx < 0 ? "next" : "previous";
}

/** Text cut into plain pieces and web addresses, so that addresses can be links. A full stop after one is not part of it. */
export const splitLinks = (text: string) =>
  text.split(/(https?:\/\/[^\s<>"]*[^\s<>"'.,;:!?)\]])/).map((part, i) => ({ text: part, link: i % 2 === 1 }));
