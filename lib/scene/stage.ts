// The one WebGL renderer for the whole site. The castle, the rooms and the PS book take turns on it.
// It draws at an even pace and fixed sharpness, and rests when nothing moves or nobody is looking.
// Rules: docs/04-quality.md

import { pixelRatio, RefreshMeter, SafetyStep } from "./pace";

const LONGEST_STEP = 0.05;

export type Surface = {
  gl: WebGL2RenderingContext;
  canvas: HTMLCanvasElement;
  /** Size in CSS pixels. The canvas itself has `ratio` times as many. */
  width: number;
  height: number;
  ratio: number;
  /** The visitor asked for less motion: show the finished picture, and skip drifting and flying. */
  still: boolean;
};

export interface Scene {
  /**
   * Build shaders, send textures, and draw everything once, including what appears later. The canvas is hidden.
   * When `signal` aborts, `dispose` has already run: stop, and don't create anything more.
   */
  load(surface: Surface, signal: AbortSignal): Promise<void>;
  /** Draw one frame. `dt` is in seconds, at most 0.05. Return true while something is moving. */
  frame(surface: Surface, dt: number): boolean;
  /** Free every texture, buffer, shader, listener and sound. */
  dispose(surface: Surface): void;
}

type Show = { scene: Scene; host: HTMLElement; abort: AbortController; ready: boolean };

class Stage {
  private surface: Surface | null = null;
  private show: Show | null = null;
  private meter = new RefreshMeter();
  private safety = new SafetyStep();
  private lowered = false;
  private resized = false;
  private visible = false;
  private covered = false;
  private frameId = 0;
  private refreshes = 0;
  private lastRefresh = 0;
  private lastDraw = 0;

  private sizes: ResizeObserver | null = null;
  private sight: IntersectionObserver | null = null;

  /** Where the current scene is shown, if there is one */
  get host() {
    return this.show?.host ?? null;
  }

  /**
   * Shows a scene inside `host`, replacing the one before it. Resolves to true once its first frame is on screen,
   * or false if WebGL isn't available or another scene took over. Then the picture under the canvas stays visible.
   */
  async open(scene: Scene, host: HTMLElement): Promise<boolean> {
    this.close();
    const surface = (this.surface ??= this.create());
    if (!surface || surface.gl.isContextLost()) return false;

    const show: Show = { scene, host, abort: new AbortController(), ready: false };
    this.show = show;
    this.safety = new SafetyStep();
    this.lowered = false;
    surface.canvas.style.visibility = "hidden";
    host.prepend(surface.canvas);
    this.resize(surface, host);

    try {
      await scene.load(surface, show.abort.signal);
    } catch (error) {
      // A scene that was closed while loading has already been disposed.
      if (this.show !== show) return false;
      this.close();
      throw error;
    }
    if (this.show !== show) return false;

    this.resize(surface, host);
    scene.frame(surface, 0);
    surface.canvas.style.visibility = "";
    show.ready = true;
    this.sizes?.observe(host);
    this.sight?.observe(host);
    return true;
  }

  /** Leaves the current scene and frees what it used. The renderer stays for the next one. */
  close() {
    const { show, surface } = this;
    if (!show || !surface) return;
    this.show = null;
    this.rest();
    this.sizes?.disconnect();
    this.sight?.disconnect();
    this.visible = false;
    show.abort.abort();
    show.scene.dispose(surface);
    surface.canvas.remove();
  }

  /** False without WebGL. Ask before downloading a large scene. */
  available() {
    this.surface ??= this.create();
    return this.surface !== null && !this.surface.gl.isContextLost();
  }

  /** The scene as it looks now, as a picture of its own that stays when the renderer moves on */
  still(): HTMLCanvasElement | null {
    const { show, surface } = this;
    if (!show?.ready || !surface || surface.gl.isContextLost()) return null;
    const picture = document.createElement("canvas");
    picture.width = surface.canvas.width;
    picture.height = surface.canvas.height;
    // What is on the canvas is gone once the browser has shown it, so draw it again first.
    show.scene.frame(surface, 0);
    picture.getContext("2d")?.drawImage(surface.canvas, 0, 0);
    return picture;
  }

  /** The place the scene is in may have changed size just now: fit the canvas to it in the next frame, before it is painted. */
  refit() {
    this.resized = true;
    this.wake();
  }

  /** Something changed, so draw again. Cheap to call often. */
  wake() {
    if (this.frameId || !this.show?.ready || !this.visible || this.covered || document.hidden) return;
    this.refreshes = 0;
    this.lastRefresh = this.lastDraw = 0;
    this.safety.resume();
    this.frameId = requestAnimationFrame(this.tick);
  }

  /** Stops drawing while a form or a PS page hides the scene completely. */
  cover(covered: boolean) {
    this.covered = covered;
    if (covered) this.rest();
    else this.wake();
  }

  private rest() {
    cancelAnimationFrame(this.frameId);
    this.frameId = 0;
  }

  private tick = (now: number) => {
    const { show, surface } = this;
    if (!show || !surface) return;
    this.frameId = requestAnimationFrame(this.tick);

    if (this.lastRefresh) this.meter.add(now - this.lastRefresh);
    this.lastRefresh = now;
    if (this.refreshes++ % this.meter.every) return;

    const gap = this.lastDraw ? now - this.lastDraw : 0;
    this.lastDraw = now;
    if (this.resized) this.resize(surface, show.host);

    const moving = show.scene.frame(surface, Math.min(gap / 1000, LONGEST_STEP));
    // A scene may close itself, or open another, from inside its frame.
    if (this.show !== show) return;
    if (!moving) return this.rest();

    const ask = gap ? this.safety.add(gap) : null;
    if (ask) {
      this.lowered = ask === "lower";
      this.resized = true;
    }
  };

  private resize(surface: Surface, host: HTMLElement) {
    this.resized = false;
    surface.width = host.clientWidth;
    surface.height = host.clientHeight;
    surface.ratio = pixelRatio(window.devicePixelRatio, this.lowered);
    const width = Math.max(1, Math.round(surface.width * surface.ratio));
    const height = Math.max(1, Math.round(surface.height * surface.ratio));
    const { canvas, gl } = surface;
    // Setting a canvas size clears it, even to the same size.
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    gl.viewport(0, 0, width, height);
  }

  private create(): Surface | null {
    const canvas = document.createElement("canvas");
    // No edge smoothing here: the paintings don't need it, and the book asks for its own 4 samples.
    const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, depth: false, stencil: false });
    if (!gl) return null;
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%";

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const surface: Surface = { gl, canvas, width: 0, height: 0, ratio: 1, still: motion.matches };

    // These live as long as the renderer, which is as long as the page.
    motion.addEventListener("change", () => {
      surface.still = motion.matches;
      this.wake();
    });
    document.addEventListener("visibilitychange", () => (document.hidden ? this.rest() : this.wake()));
    canvas.addEventListener("webglcontextlost", (event) => {
      event.preventDefault();
      this.rest();
      canvas.style.visibility = "hidden";
    });
    canvas.addEventListener("webglcontextrestored", () => {
      const show = this.show;
      if (show) this.open(show.scene, show.host).catch(console.error);
    });

    this.sizes = new ResizeObserver(() => {
      this.resized = true;
      this.wake();
    });
    this.sight = new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting;
      if (this.visible) this.wake();
      else this.rest();
    });
    return surface;
  }
}

export const stage = new Stage();
