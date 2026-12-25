// Runs the 3D PS book beside the page. It reads where the HTML page lies, tells the scene to put its own page there,
// and says on <html data-book> what the HTML may show:
//   wait  the 3D book is on its way. Nothing flat shows meanwhile. See styles/ps.css
//   busy  something is moving, so the text is hidden (but still there for screen readers)
//   landed  the page has just come to rest, so its text appears
//   open  the text is simply there
// Without the attribute the book is the flat one.

import { finishMotion } from "@/components/PageTabs";
import { play } from "@/lib/sound";
import { stage } from "../stage";
import type { BookScene } from "./scene";
import { inWindow, type Box } from "./space";
import { bookIsShown, HAS_ROOM, isArriving } from "./when";

const SEEN = "woc-book";
const root = typeof document === "undefined" ? (null as never) : document.documentElement; // imported on the server too

/** The pages fly out on the first visit only. */
function firstTime() {
  try {
    return !localStorage.getItem(SEEN);
  } catch {
    return false; // private windows may refuse
  }
}

function remember() {
  try {
    localStorage.setItem(SEEN, "open");
  } catch {
    // They fly again next time.
  }
}

export class Director {
  private desk: HTMLElement;
  private media = window.matchMedia(HAS_ROOM);
  private stop = new AbortController();
  private sizes = new ResizeObserver(() => this.measure());
  private scene: BookScene | null = null;
  /** The scene is on the screen. */
  private live = false;
  private entering = false;
  private contents = true;
  private book: Box | null = null;
  /** The page in front, measured from the top of the document, because the canvas stays in the window while it scrolls */
  private front: Box | null = null;
  /** Where the window was before the address changed */
  private scrolled = 0;
  private hurry = false;
  private swallow = false;

  constructor(
    /** The canvas goes in here. */
    private host: HTMLElement,
    /** An empty box where the open pages lie, for when the contents aren't on the page to be measured */
    private spread: HTMLElement,
  ) {
    this.desk = host.closest<HTMLElement>(".desk")!;
    const { signal } = this.stop;
    this.media.addEventListener("change", () => this.decide(), { signal });
    window.addEventListener("scroll", () => (this.scrolled = window.scrollY), { passive: true, signal });
    window.addEventListener("pointerdown", (event) => this.skip(event), { capture: true, passive: true, signal });
    window.addEventListener("keydown", () => this.skip(), { capture: true, signal });
    window.addEventListener("pointermove", (event) => this.look(event), { passive: true, signal });
    window.addEventListener("click", (event) => this.click(event), { capture: true, signal });
    // The browser took the graphics card away: back to the flat book.
    host.addEventListener("webglcontextlost", () => this.leave(), { capture: true, signal });
  }

  /** The address is now `path`. Call it before the browser paints. */
  show(path: string) {
    const contents = path === "/ps";
    const turned = contents !== this.contents;
    const before = this.contents ? -this.scrolled : 0;
    const from = this.seen(this.scrolled);
    this.contents = contents;
    if (!this.live) return this.decide();
    root.dataset.book = turned ? "busy" : "open";
    // Once the page has been put in place and scrolled, which happens before the next paint
    queueMicrotask(() => {
      if (!this.live || !this.scene) return;
      this.measure();
      this.scrolled = window.scrollY;
      if (!turned) return;
      this.hurry = false;
      this.scene.nudge(before - (contents ? -this.scrolled : 0));
      if (contents) this.scene.drop(from ?? this.book!);
      else {
        play("page");
        this.scene.lift(this.seen()!);
      }
      stage.refit();
    });
  }

  close() {
    this.stop.abort();
    this.leave();
  }

  /** 3D or flat? Also when the window changes size, or the visitor asks for less motion. */
  private decide() {
    if (!this.media.matches) return this.leave();
    if (this.entering || this.live) return;
    root.dataset.book = "wait";
    this.entering = true;
    void this.enter().finally(() => (this.entering = false));
  }

  private async enter() {
    const { signal } = this.stop;
    const gone = () => signal.aborted || !this.media.matches;
    try {
      if (!stage.available()) return this.leave();
      const { BookScene } = await import("./scene");
      if (gone()) return;
      this.measure();
      const { contents } = this;
      const swirl = contents && firstTime();
      const scene = (this.scene = new BookScene({
        book: this.book!,
        page: contents ? null : this.seen(),
        arrive: isArriving(),
        swirl,
        onOpen: () => this.open(),
      }));
      const shown = await stage.open(scene, this.host);
      if (gone()) return;
      if (!shown) return this.leave();
      this.live = true;
      if (swirl) remember();
      // Someone may have turned to another page while it loaded.
      this.measure();
      if (contents !== this.contents) {
        if (this.contents) scene.drop(this.seen() ?? this.book!);
        else scene.lift(this.seen()!);
      }
      root.dataset.book = scene.isOpen ? "open" : "busy";
      if (!scene.isOpen) play("page");
      this.sizes.observe(this.desk);
      stage.wake();
    } catch (error) {
      if (gone()) return;
      // The flat book does everything this one does.
      console.warn(error);
      this.leave();
    } finally {
      if (!signal.aborted) bookIsShown();
    }
  }

  private leave() {
    this.live = false;
    this.scene = null;
    this.sizes.disconnect();
    delete root.dataset.book;
    if (stage.host === this.host) stage.close();
  }

  private open() {
    root.dataset.book = "landed";
    if (this.hurry) finishMotion();
    this.hurry = false;
  }

  /** The page in front as it is seen when the window has scrolled this far */
  private seen(scrolled = window.scrollY) {
    return this.front && inWindow({ ...this.front, top: this.front.top - scrolled }, window.innerHeight);
  }

  /** Where the HTML page lies on the canvas. The one that isn't open is worked out from the other. */
  private measure() {
    const leaf = [...this.desk.querySelectorAll<HTMLElement>(".leaf")].find((one) => one.getClientRects().length);
    if (!leaf) return;
    const at = leaf.getBoundingClientRect();
    const base = this.host.getBoundingClientRect();
    const box: Box = { left: at.left - base.left, top: at.top - base.top, width: at.width, height: at.height };
    if (this.contents) this.book = box;
    else {
      this.front = { ...box, top: at.top + window.scrollY };
      const book = this.spread.getBoundingClientRect();
      this.book = { left: book.left - base.left, top: book.top - base.top, width: book.width, height: Math.max(book.height, this.book?.height ?? 0) };
    }
    this.scene?.place(this.book!, this.contents ? null : this.seen());
    if (this.live) stage.wake();
  }

  private skip(event?: PointerEvent) {
    if (!this.live || root.dataset.book !== "busy") return;
    this.hurry = true;
    this.scene?.finish();
    stage.wake();
    // The click that hurries things along does nothing else on the desk.
    this.swallow = event !== undefined && this.desk.contains(event.target as Node);
  }

  private look(event: PointerEvent) {
    if (!this.live || event.pointerType !== "mouse") return;
    this.scene?.look((event.clientX / window.innerWidth) * 2 - 1, (event.clientY / window.innerHeight) * 2 - 1);
    // While someone reads, the picture rests.
    if (this.contents) stage.wake();
  }

  private click(event: MouseEvent) {
    if (this.swallow) {
      this.swallow = false;
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    const target = event.target as Element;
    if (!this.live || this.contents || !this.desk.contains(target) || target.closest(".leaf, a") || !window.getSelection()?.isCollapsed) return;
    // Beside the page: put it back
    this.desk.querySelectorAll<HTMLAnchorElement>('[data-turn="close"]').forEach((tab) => tab.getClientRects().length && tab.click());
  }
}
