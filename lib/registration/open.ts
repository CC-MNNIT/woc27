import type { EventId } from "@/data/types";
import { preselect } from "./saved";

/**
 * Goes to the registration form with an event already selected. Call it from any client component:
 *   <button onClick={() => openRegistration("devjam")}>
 * A plain link does the same without JavaScript: <Link href="/?event=devjam#register">
 */
export function openRegistration(event: EventId) {
  preselect(event);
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
  requestAnimationFrame(() => {
    const title = stepTitle();
    const book = title?.closest(".book");
    if (!title || !book) return;
    title.focus({ preventScroll: true });
    const { top } = book.getBoundingClientRect();
    if (top < 64 || top > window.innerHeight / 4) book.scrollIntoView({ behavior: "instant" });
  });
}
