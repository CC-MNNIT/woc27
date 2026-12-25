import { ViewTransition, type ReactNode } from "react";

// How a page comes and goes. The names are the transition types set on the links, and the moves are in styles/ps.css.
const enter = { next: "leaf-under", previous: "leaf-return", open: "leaf-rise", close: "leaf-rise", default: "none" };
const exit = { next: "leaf-away", previous: "leaf-stay", open: "leaf-fade", close: "leaf-fade", default: "none" };

/**
 * What lies open in the book: a spread or a single page. It must be the outermost thing a page renders, or React won't
 * see it come and go.
 */
export default function Leaf({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter={enter} exit={exit} default="none">
      <div className="leaf">{children}</div>
    </ViewTransition>
  );
}
