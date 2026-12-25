"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { castle, letter as text } from "@/data/site";
import { isTall, toScreen, type Camera } from "@/lib/scene/castle/camera";
import type { CastleScene } from "@/lib/scene/castle/scene";
import { stage } from "@/lib/scene/stage";

const root = () => document.documentElement;
const CRACK_MS = 700;

/** While the letter is open, the page around it can't be reached. */
function hold(section: HTMLElement) {
  const around = [document.querySelector("header"), section.querySelector(".castle-text"), ...document.querySelectorAll("#content section:not(.castle), #content footer")];
  around.forEach((element) => {
    element?.setAttribute("inert", "");
    element?.setAttribute("data-held", "");
  });
}

function release() {
  document.querySelectorAll("[data-held]").forEach((element) => {
    element.removeAttribute("inert");
    element.removeAttribute("data-held");
  });
}

/** The moving castle, the letter that opens it, and the lit places that can be clicked. */
export default function CastleStage({ letter, teams = 0 }: { letter: ReactNode; teams?: number }) {
  const host = useRef<HTMLDivElement>(null);
  const sealButton = useRef<HTMLButtonElement>(null);
  const scene = useRef<CastleScene | null>(null);
  const ready = useRef<Promise<boolean> | null>(null);
  const latestTeams = useRef(teams);
  const [view, setView] = useState<Camera | null>(null);

  const settle = useCallback(() => {
    delete root().dataset.opening;
    release();
    try {
      localStorage.setItem("woc-seal", "broken");
    } catch {
      // Private windows may refuse. The letter then shows again next time.
    }
  }, []);

  useEffect(() => {
    const box = host.current!;
    const section = box.closest("section")!;
    const words = section.querySelector<HTMLElement>(".castle-text")!;
    let closed = false;

    if (root().dataset.opening) {
      hold(section);
      section.querySelector<HTMLElement>(".letter")!.focus({ preventScroll: true });
    }

    const open = async () => {
      const { CastleScene } = await import("@/lib/scene/castle/scene");
      if (closed) return false;
      const next = new CastleScene({
        teams: latestTeams.current,
        opening: root().dataset.opening !== undefined,
        lake: () => words.offsetHeight + 44,
        onCamera: (camera) => setView({ ...camera }),
        onTitle: () => (root().dataset.opening = "title"),
        onEnd: settle,
      });
      scene.current = next;
      const shown = await stage.open(next, box);
      if (shown) section.dataset.live = "";
      return shown;
    };
    const start = () => {
      ready.current = open().catch((error) => {
        // The finished picture stays under the canvas, so the page still works.
        console.warn(error);
        return false;
      });
    };
    start();

    // Turning a phone sideways needs the other painting.
    let tall = isTall(box.clientWidth, box.clientHeight);
    const sizes = new ResizeObserver(() => {
      scene.current?.measure();
      const now = isTall(box.clientWidth, box.clientHeight);
      if (now === tall) return;
      tall = now;
      start();
    });
    sizes.observe(box);
    sizes.observe(words);

    const look = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      scene.current?.look((event.clientX / innerWidth) * 2 - 1, (event.clientY / innerHeight) * 2 - 1);
    };
    section.addEventListener("pointermove", look);

    return () => {
      closed = true;
      sizes.disconnect();
      section.removeEventListener("pointermove", look);
      delete section.dataset.live;
      stage.close();
      release();
      // Left the page in the middle of the opening
      queueMicrotask(() => section.isConnected || delete root().dataset.opening);
    };
  }, [settle]);

  useEffect(() => {
    latestTeams.current = teams;
    scene.current?.setTeams(teams);
    stage.wake();
  }, [teams]);

  const finish = useCallback(() => {
    scene.current?.finish();
    settle();
    stage.wake();
  }, [settle]);

  const breakSeal = async () => {
    root().dataset.opening = "breaking";
    const seal = sealButton.current!.getBoundingClientRect();
    const [shown] = await Promise.all([ready.current, new Promise((done) => setTimeout(done, CRACK_MS))]);
    // Skipped while the seal was cracking
    if (root().dataset.opening !== "breaking") return;
    if (!shown) return settle();
    root().dataset.opening = "ink";
    const box = host.current!.getBoundingClientRect();
    scene.current!.play(seal.left + seal.width / 2 - box.left, seal.top + seal.height / 2 - box.top);
    stage.wake();
  };

  return (
    <>
      <div ref={host} className="castle-canvas" />
      <nav className="castle-places" aria-label={castle.placesLabel}>
        {view &&
          castle.places.map((place) => {
            const [x, y, width, height] = place.at[view.tall ? "tall" : "wide"];
            const [left, top] = toScreen(view, x, y);
            return (
              <Link key={place.href} href={place.href} aria-label={place.label} style={{ left, top, width: width * view.scale, height: height * view.scale }}>
                <span>{place.label}</span>
              </Link>
            );
          })}
      </nav>
      <dialog open className="letter" aria-label={`${castle.title} ${castle.edition}`} tabIndex={-1}>
        <div className="letter-sheet">
          <div className="letter-words">{letter}</div>
          <button ref={sealButton} type="button" className="seal" onClick={breakSeal}>
            <span className="seal-wax" aria-hidden="true">
              <i />
              <i />
            </span>
            {text.prompt}
          </button>
        </div>
      </dialog>
      {/* A click anywhere during the opening jumps to its end. */}
      <button type="button" className="letter-skip" onClick={finish}>
        {text.skip}
      </button>
    </>
  );
}
