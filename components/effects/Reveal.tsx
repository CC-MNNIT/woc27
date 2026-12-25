"use client";
import { useEffect } from "react";

const TARGETS = [
  ".section-heading", ".story-lead", ".body-copy", ".story-art", ".pillar", ".challenge-card", ".journey-step",
  ".rule-grid li", ".patron-grid li", ".member", ".faq-item", ".invitation-frame",
].join(",");

export default function Reveal() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.filter((entry) => entry.isIntersecting).forEach(({ target }) => {
        target.classList.add("is-visible");
        observer.unobserve(target);
      }),
      { threshold: 0.12 },
    );
    document.querySelectorAll<HTMLElement>(TARGETS).forEach((element) => {
      const index = [...element.parentElement!.children].indexOf(element);
      element.style.setProperty("--delay", `${(index % 4) * 110}ms`);
      element.classList.add("reveal");
      observer.observe(element);
    });
    return () => observer.disconnect();
  }, []);

  return null;
}
