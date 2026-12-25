"use client";
import { useCallback, useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { castle, letter as text } from "@/data/site";
import { isTall, toScreen, type Camera } from "@/lib/scene/castle/camera";
import type { CastleScene } from "@/lib/scene/castle/scene";
import { calm, flyIn } from "@/lib/scene/fly";
import { stage } from "@/lib/scene/stage";
import { play, rememberedSound, setSound } from "@/lib/sound";
import { takeTurns } from "@/lib/scene/turns";

const root = () => document.documentElement;
const CRACK_MS = 700;

// There is one castle. The number of teams arrives later than the page, so it is kept here for the scene to pick up.
let teamCount = 0;
let liveScene: CastleScene | null = null;

/** Lights one window for every team. */
export function TeamLights({ teams }: { teams: number }) {
  useEffect(() => {
    teamCount = teams;
    liveScene?.setTeams(teams);
    stage.wake();
  }, [teams]);
  return null;
}

/** While the letter is open, the page around it can't be reached. */
function hold(section: HTMLElement) {
  const around = [document.querySelector("header"), section.querySelector(".castle-text"), ...document.querySelectorAll("#content section:not(#castle), #content footer")];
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

/** The moving castle over its finished picture, the letter that opens it, and the lit places that can be clicked. */
export default function CastleStage({ picture, letter }: { picture: ReactNode; letter: ReactNode }) {
  const host = useRef<HTMLDivElement>(null);
  const sealButton = useRef<HTMLButtonElement>(null);
  const scene = useRef<CastleScene | null>(null);
  const ready = useRef<Promise<boolean> | null>(null);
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
        teams: teamCount,
        opening: root().dataset.opening !== undefined,
        lake: () => words.offsetHeight + 44,
        onCamera: (camera) => setView({ ...camera }),
        onTitle: () => (root().dataset.opening = "title"),
        onEnd: settle,
      });
      scene.current = liveScene = next;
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
    // The letter covers the castle, so it can get ready at once. Later it takes turns with the rooms.
    if (root().dataset.opening) start();
    const stop = takeTurns(section.querySelector<HTMLElement>(".castle-here")!, box, "castle", start);

    // Turning a phone sideways needs the other painting.
    let tall = isTall(box.clientWidth, box.clientHeight);
    const sizes = new ResizeObserver(() => {
      scene.current?.measure();
      const now = isTall(box.clientWidth, box.clientHeight);
      if (now === tall) return;
      tall = now;
      if (stage.host === box) start();
    });
    sizes.observe(box);
    sizes.observe(words);

    const look = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      scene.current?.look((event.clientX / innerWidth) * 2 - 1, (event.clientY / innerHeight) * 2 - 1);
    };
    // Someone moving with the Tab key must see what they are on, and it fades while scrolling into the castle.
    const enter = (event: FocusEvent) => {
      if (event.target === section || !(event.target as Element).matches(":focus-visible")) return;
      if (section.getBoundingClientRect().top < -1) section.scrollIntoView({ behavior: "instant" });
    };
    section.addEventListener("pointermove", look);
    section.addEventListener("focusin", enter);

    return () => {
      closed = true;
      sizes.disconnect();
      section.removeEventListener("pointermove", look);
      section.removeEventListener("focusin", enter);
      delete section.dataset.live;
      stop();
      liveScene = null;
      release();
      // Left the page in the middle of the opening
      queueMicrotask(() => section.isConnected || delete root().dataset.opening);
    };
  }, [settle]);

  const finish = useCallback(() => {
    scene.current?.finish();
    settle();
    stage.wake();
  }, [settle]);

  const breakSeal = async () => {
    root().dataset.opening = "breaking";
    // This click is the first moment a browser allows sound.
    if (rememberedSound() !== "off") setSound(true);
    play("seal");
    const seal = sealButton.current!.getBoundingClientRect();
    const [shown] = await Promise.all([ready.current, new Promise((done) => setTimeout(done, CRACK_MS))]);
    // Skipped while the seal was cracking
    if (root().dataset.opening !== "breaking") return;
    if (!shown) return settle();
    root().dataset.opening = "ink";
    play("ink");
    const box = host.current!.getBoundingClientRect();
    scene.current!.play(seal.left + seal.width / 2 - box.left, seal.top + seal.height / 2 - box.top);
    stage.wake();
  };

  const visit = (event: MouseEvent, id: string, at: readonly [number, number]) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || calm()) return;
    event.preventDefault();
    void flyIn(host.current!.closest<HTMLElement>(".castle-view")!, at, id);
  };

  return (
    <>
      <div className="castle-view">
        {picture}
        <div ref={host} className="castle-canvas" />
      </div>
      <nav className="castle-places" aria-label={castle.placesLabel}>
        {view &&
          castle.places.map((place) => {
            const [x, y, width, height] = place.at[view.tall ? "tall" : "wide"];
            const [left, top] = toScreen(view, x, y);
            const style = { left, top, width: width * view.scale, height: height * view.scale };
            return (
              <a
                key={place.room}
                href={`#${place.room}`}
                aria-label={place.label}
                style={style}
                onClick={(event) => visit(event, place.room, [left + place.pane[0] * view.scale, top + place.pane[1] * view.scale])}
              >
                <span>{place.label}</span>
              </a>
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
