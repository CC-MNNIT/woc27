import { sponsorsSection } from "@/content/sponsors";
import Picture from "./Picture";

const { title, plank, link, email, subject } = sponsorsSection.letter;
const href = `mailto:${email}?subject=${encodeURIComponent(subject)}`;

/** The one invitation to the next sponsor. With the mouse on it, it shows the address it goes to. */
const Words = ({ text }: { text: string }) => (
  <>
    <span className="wanted-title">{text}</span>
    <span className="wanted-link">
      <b>{link}</b>
      <span aria-hidden="true">{email}</span>
    </span>
  </>
);

/** It stands on the bottom shelf, sealed with wax. */
export const Letter = () => (
  <a className="wanted" href={href}>
    <span className="wanted-paper">
      <Picture name="shop-letter" />
      <Words text={title} />
    </span>
    <Picture name="shop-wax" className="wanted-seal" />
  </a>
);

/** Under the window, when the shelves are full. */
export const Plank = () => (
  <a className="invite" href={href}>
    <Picture name="shop-invite" />
    <Words text={plank} />
  </a>
);
