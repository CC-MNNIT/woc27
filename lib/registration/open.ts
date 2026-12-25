import type { EventId } from "@/content/types";
import { preselect } from "./saved";

/**
 * Goes to the registration form with an event already selected. Call it from any client component:
 *   <button onClick={() => openRegistration("devjam")}>
 * A plain link does the same without JavaScript: <Link href="/?event=devjam#register">
 */
export function openRegistration(event: EventId) {
  preselect(event);
  forgetDone();
  const section = document.getElementById("register");
  // `offsetParent` is empty when Next.js keeps the home page hidden behind another page.
  if (!section?.offsetParent) return window.location.assign("/#register");
  window.history.pushState(null, "", "#register");
  section.scrollIntoView();
  requestAnimationFrame(() => (stepTitle() ?? section).focus({ preventScroll: true }));
}

const stepTitle = () => document.getElementById("register-step");

/** After the form shows something new: moves the focus to its title, and the page to the top of the book. */
export function focusStep() {
  forgetDone();
  requestAnimationFrame(() => {
    const title = stepTitle();
    const book = title?.closest(".book");
    if (!title || !book) return;
    title.focus({ preventScroll: true });
    const { top } = book.getBoundingClientRect();
    if (top < 64 || top > window.innerHeight / 4) book.scrollIntoView({ behavior: "instant" });
  });
}

/**
 * After registering: the focus goes to the title, and the page to where the team ID and the castle's new window can
 * both be seen. On a screen too short for both, the book wins.
 *
 * It moves the place where a link to #register lands, because Next.js goes there once more when the server's answer
 * redraws the page.
 */
export function showDone() {
  const section = document.getElementById("register");
  const title = stepTitle();
  const book = title?.closest(".book");
  const note = document.getElementById("register-note");
  const castle = document.querySelector(".dawn");
  if (!section || !title || !book || !note || !castle) return focusStep();
  title.focus({ preventScroll: true });
  // Everything from the top of the section, which is also the top of the picture
  const from = section.getBoundingClientRect().top;
  const top = book.getBoundingClientRect().top - from - MENU - 16;
  const low = note.getBoundingClientRect().bottom - from + 24 - innerHeight;
  const high = castle.getBoundingClientRect().height * HIGHEST_WINDOW - MENU - 24;
  const target = high >= low ? Math.min(top, (high + low) / 2) : top;
  const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  section.style.scrollMarginTop = `${-target - padding}px`;
  section.scrollIntoView({ behavior: "instant" });
}

const MENU = 64;
/** The top of the biggest window a team can get, as a part of the picture's height. Measured in art/sunrise. */
const HIGHEST_WINDOW = 0.46;

/** A new form is shown at the top of the window again. */
const forgetDone = () => document.getElementById("register")?.style.removeProperty("scroll-margin-top");
