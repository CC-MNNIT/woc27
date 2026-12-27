"use client";
import { useEffect, useRef } from "react";
import { follow, MAN, POSES, STILL, walkAt } from "@/lib/team-walk";

/** Where the scene plays. The same as "the walk down the team's stair" in styles/people.css */
const LAPTOP = "(min-width: 60rem) and (min-aspect-ratio: 125/100) and (min-height: 35rem) and (prefers-reduced-motion: no-preference)";
const SHEETS = ["wall", "text", "near", "far", "door", "gleam", "stair", "walker", "rail"];
const ROWS = (POSES.down + POSES.land + POSES.walk) / POSES.across;
const OPEN = 76; // degrees
const NOSE = 990; // how far into the picture of the dark the light reaches, and how far down, in units of the wall
const RISE = 1240;

/**
 * The lamplighter on the team's stair, and the dark he takes away. On a laptop this moves the whole scene: it glides after the page, so a
 * notch of a mouse wheel is a movement and not a leap. It rests when nothing moves. What happens when is in lib/team-walk.ts.
 * Someone who comes by the Tab key, or who searches or prints the page, must not end up in the dark.
 */
export default function TeamWalk() {
  const dark = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = dark.current!.closest<HTMLElement>(".team")!;
    const stop = new AbortController();
    const { signal } = stop;
    const light = () => (section.dataset.lit = "");
    const laptop = matchMedia(LAPTOP);
    const one = (name: string) => section.querySelector<HTMLElement>(`.team-${name}`)!;
    const sheets = SHEETS.map(one);
    const [man, poses, leaf, lamp, spill] = ["man", "poses", "leaf", "lamp", "spill"].map(one);
    const gleam = section.querySelector<HTMLElement>(".team-gleam > img")!;
    const windows = [...section.querySelectorAll<HTMLElement>(".team-windows i")];
    const moving = [...sheets, dark.current!, man, poses, leaf, lamp, spill, gleam, ...windows];

    // How far each sheet goes when the view follows him to the door. It keeps its floor level and grows; the near ones grow more.
    let window = { width: 0, height: 0, u: 1, edge: 0 };
    let ways: { x: number; y: number; grow: number }[] = [];
    const measure = () => {
      const u = Math.min(innerWidth / 1600, innerHeight / 900);
      const [ox, oy] = [(innerWidth - 1600 * u) / 2, (innerHeight - 900 * u) * 0.4];
      window = { width: innerWidth, height: innerHeight, u, edge: -ox / u };
      ways = sheets.map((sheet) => {
        const style = getComputedStyle(sheet);
        const [grow, from, to] = ["--grow", "--from", "--to"].map((name) => Number(style.getPropertyValue(name)));
        return { grow, x: 0.64 * innerWidth - ox + (to - from * grow) * u, y: 0.85 * innerHeight - oy - 850 * grow * u };
      });
    };

    let shown = Number.NaN;
    let frame = 0;
    let last = 0;
    const goal = () => (-section.getBoundingClientRect().top / window.height) * 100;

    const draw = () => {
      const now = walkAt(shown, window.edge);
      const { u } = window;
      ways.forEach(({ x, y, grow }, i) => {
        // The sheets are laid out as large as they get, so they are sharp at the end too.
        sheets[i].style.transform = `translate(${x * now.view}px, ${y * now.view}px) scale(${(1 + (grow - 1) * now.view) / grow})`;
      });
      const near = ways[SHEETS.indexOf("walker")].grow * u;
      man.style.transform = `translate(${now.man.x * near}px, ${(now.man.y + now.man.low) * near}px)`;
      poses.style.transform = `translate(${((now.man.pose % POSES.across) * -100) / POSES.across}%, ${(Math.floor(now.man.pose / POSES.across) * -100) / ROWS}%)`;
      dark.current!.style.transform = `translate(${(now.dark.x - NOSE) * u}px, ${(now.dark.x * 0.56 - RISE) * u}px) scale(4)`;
      dark.current!.style.opacity = String(now.dark.opacity);
      leaf.style.transform = `rotateY(${now.door * OPEN}deg)`;
      gleam.style.opacity = String(now.gleam);
      lamp.style.opacity = String(now.lamp);
      spill.style.opacity = String(now.spill);
      windows.forEach((pane, i) => (pane.style.opacity = String(now.windows[i])));
    };
    const step = (time: number) => {
      const to = goal();
      const before = shown;
      shown = Number.isNaN(shown) ? to : follow(shown, to, Math.min(0.05, (time - last) / 1000));
      last = time;
      if (shown !== before) draw();
      frame = shown === to ? 0 : requestAnimationFrame(step);
    };
    const wake = () => {
      if (frame || !laptop.matches) return;
      last = performance.now();
      frame = requestAnimationFrame(step);
    };
    const fit = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      shown = Number.NaN;
      if (laptop.matches) {
        measure();
        wake();
      } else for (const part of moving) part.style.transform = part.style.opacity = "";
    };

    // Far from the wall nothing listens, and nothing is kept ready on the graphics chip.
    let around = false;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting === around) return;
        around = entry.isIntersecting;
        section.toggleAttribute("data-around", around);
        if (!around) return removeEventListener("scroll", wake);
        addEventListener("scroll", wake, { signal, passive: true });
        fit();
        // The light in the street waits unseen until the door is open. By then it must be there, and ready to be shown.
        section.querySelectorAll("img").forEach((picture) => {
          if (!laptop.matches && picture.classList.contains("team-poses")) return;
          picture.loading = "eager";
          picture.decode().catch(() => {});
        });
      },
      { rootMargin: "100%" },
    );
    near.observe(section);
    addEventListener("resize", () => around && fit(), { signal });
    laptop.addEventListener("change", () => around && fit(), { signal });

    const enter = (event: FocusEvent) => {
      const target = event.target as Element;
      if (!target.matches(".portrait-hook:focus-visible") || !laptop.matches) return;
      const at = (-section.getBoundingClientRect().top / innerHeight) * 100;
      if (at < STILL[0] || at > STILL[1]) section.scrollIntoView({ behavior: "instant" });
    };
    section.addEventListener("focusin", enter, { signal });
    addEventListener("beforeprint", light, { signal });
    // Before the page is searched, so the names are found in the light
    addEventListener("keydown", (event) => (event.key === "F3" || ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "f")) && light(), { signal });
    return () => {
      stop.abort();
      near.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return <div ref={dark} className="team-dark" aria-hidden="true" />;
}

/** The lamplighter himself. He is only there on a laptop. */
export function TeamMan() {
  return (
    <div className="team-walker" aria-hidden="true">
      <div className="team-man" style={{ "--size": MAN.size } as React.CSSProperties}>
        <div className="team-man-light" />
        <div className="team-man-box">
          {/* oxlint-disable-next-line nextjs/no-img-element -- already sized and compressed */}
          <img className="team-poses" src="/art/people-walker.webp" alt="" loading="lazy" decoding="async" />
        </div>
      </div>
    </div>
  );
}
