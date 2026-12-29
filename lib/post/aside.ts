/** Marks <html data-reading> while one of `words` is in the lowest part of the window, where the gramophone stands. */
export function keepCornerFree(words: Iterable<Element>) {
  const page = document.documentElement;
  const low = new Set<Element>();
  const seen = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) low[isIntersecting ? "add" : "delete"](target);
      page.toggleAttribute("data-reading", low.size > 0);
    },
    { rootMargin: "-82% 0px 0px 0px" },
  );
  for (const element of words) seen.observe(element);
  return () => {
    seen.disconnect();
    page.removeAttribute("data-reading");
  };
}
