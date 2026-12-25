import places from "@/public/art/castle.json";
import { buildProgram, createTexture, loadBitmap, nextFrame, noiseTexture, uniformsOf } from "../gl";
import type { Scene, Surface } from "../stage";
import { camera, isTall, type Camera } from "./camera";
import { Lights, type Pane } from "./lights";
import { SHADER } from "./shader";

const PICTURES = { uBack: "back", uWash: "wash", uLine: "ink" } as const;

/** Seconds of each part of the opening: when it starts and ends. It begins once the seal has broken. */
const OPENING = { ink: [0, 1.7], thin: [0.9, 3.3], lines: [2.6, 6.4], wash: [4.8, 8.8], rooms: [8, 9], windows: [8.6, 10.4] } as const;
/** On tall screens the moon stays below the logo: this many CSS pixels, plus its own radius in painting units. */
const LOGO = 84;
const MOON = 50;
const TITLE = 8.6;
const END = 10.4;

const ease = (t: number) => t * t * (3 - 2 * t);

export type CastleOptions = {
  teams: number;
  /** Start as a blank sheet and wait for `play()`, instead of showing the finished castle. */
  opening: boolean;
  /** Height of the text that lies on the lake on tall screens, in CSS pixels */
  lake: () => number;
  /** The castle moved on the screen, so anything placed over it must move too. */
  onCamera: (view: Camera) => void;
  onTitle: () => void;
  onEnd: () => void;
};

export class CastleScene implements Scene {
  private program: WebGLProgram | null = null;
  private at: Record<string, WebGLUniformLocation> = {};
  private textures: WebGLTexture[] = [];
  private lightsTexture: WebGLTexture | null = null;
  private lights: Lights | null = null;
  private view: Camera | null = null;
  private tall = false;
  private placed = [0, 0];

  private time = 20;
  private clock: number;
  private playing = false;
  private titled = false;
  private speed = 1;
  private drop = [0, 0];
  private aim = [0, 0];
  private shift = [0, 0];

  constructor(private options: CastleOptions) {
    this.clock = options.opening ? -1 : END;
  }

  async load({ gl, width, height }: Surface, signal: AbortSignal) {
    this.tall = isTall(width, height);
    const name = this.tall ? "tall" : "wide";
    const files = [...Object.values(PICTURES).map((part) => `castle-${name}-${part}`), "castle-boat", ...(this.tall ? [] : ["castle-front"])];
    const bitmaps = await Promise.all(files.map((file) => loadBitmap(`/art/${file}.webp`, signal)));
    signal.throwIfAborted();

    const place = places[name];
    this.program = buildProgram(gl, SHADER);
    this.at = uniformsOf(gl, this.program);
    this.lights = new Lights(place.windows as Pane[], place.view);
    gl.useProgram(this.program);

    const names = [...Object.keys(PICTURES), "uBoatPic", ...(this.tall ? [] : ["uFront"])];
    for (const [unit, uniform] of names.entries()) {
      await nextFrame(signal);
      gl.activeTexture(gl.TEXTURE0 + unit);
      this.textures.push(createTexture(gl, bitmaps[unit], { mips: uniform === "uWash" }));
      gl.uniform1i(this.at[uniform], unit);
      bitmaps[unit].close();
    }
    await nextFrame(signal);
    gl.activeTexture(gl.TEXTURE5);
    this.textures.push(noiseTexture(gl));
    gl.uniform1i(this.at.uNoise, 5);
    if (this.tall) gl.uniform1i(this.at.uFront, 0);
    gl.activeTexture(gl.TEXTURE6);
    if (this.clock >= END) this.lights.show(this.options.teams);
    this.lightsTexture = createTexture(gl, this.lights.canvas, { mips: true });
    gl.uniform1i(this.at.uLights, 6);

    const hall = (place.windows as Pane[]).filter((p) => p.room === "hall");
    const left = Math.min(...hall.map((p) => p.x - p.w / 2));
    const right = Math.max(...hall.map((p) => p.x + p.w / 2));
    const top = Math.min(...hall.map((p) => p.y - p.h));
    const bottom = Math.max(...hall.map((p) => p.y));
    gl.uniform4f(this.at.uHall, (left + right) / 2, (top + bottom) / 2, (right - left) / 2, (bottom - top) / 2);
    gl.uniform4fv(this.at.uCastleAt, place.view);
    gl.uniform2fv(this.at.uMoon, place.moon);
    gl.uniform2fv(this.at.uSmoke, place.smoke);
    gl.uniform1f(this.at.uFrontOn, this.tall ? 0 : 1);
  }

  /** The seal broke at this point of the screen: let the ink fall there. */
  play(x: number, y: number) {
    this.drop = [x, y];
    this.view = null;
    this.speed = this.tall ? 1.5 : 1;
    this.clock = Math.max(this.clock, 0);
    this.playing = true;
  }

  /** Jump to the finished castle. */
  finish() {
    this.clock = Math.max(this.clock, END);
    this.playing = true;
  }

  setTeams(teams: number) {
    this.options.teams = teams;
  }

  /** Where the mouse is, from -1 to 1 each way */
  look(x: number, y: number) {
    this.aim[0] = x;
    this.aim[1] = y;
  }

  /** Measure again, for example when the text over the lake changed height. */
  measure() {
    this.view = null;
  }

  frame(surface: Surface, dt: number) {
    const { gl, still } = surface;
    const { at, options } = this;
    if (!this.program || !this.lights) return false;

    if (this.playing) {
      this.clock += dt * this.speed;
      if (!this.titled && this.clock >= TITLE) {
        this.titled = true;
        options.onTitle();
      }
      if (this.clock >= END) {
        this.playing = false;
        options.onEnd();
      }
    }
    if (!still) this.time += dt;
    const t = this.time;
    const part = ([from, to]: readonly [number, number]) => ease(Math.min(1, Math.max(0, (this.clock - from) / (to - from))));

    const lit = this.clock >= END ? options.teams : options.teams * part(OPENING.windows);
    if (this.lights.show(lit)) {
      gl.activeTexture(gl.TEXTURE6);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, this.lights.canvas);
      gl.generateMipmap(gl.TEXTURE_2D);
    }

    this.place(surface);
    const view = this.view!;
    const follow = still ? 0 : 1 - Math.exp(-3 * dt);
    this.shift[0] += (this.aim[0] * -7 - this.shift[0]) * follow;
    this.shift[1] += (this.aim[1] * -3 - this.shift[1]) * follow;

    // The hall's lights dip gently now and then: one slow breath, never a flash.
    const calm = Math.max(0, Math.sin(t * 0.23) * Math.sin(t * 0.37 + 1) - 0.25);
    gl.uniform1f(at.uFlicker, still ? 0 : calm * (0.34 + 0.2 * Math.sin(t * 5.1) + 0.12 * Math.sin(t * 8.3)));

    const [bx, by, bw, bh] = places.boat.view;
    const size = this.tall ? 0.72 : 1;
    const sway = this.tall ? 5 : 16;
    const x = (this.tall ? view.x + 26 : bx) + (still ? 0 : Math.sin(t * 0.06) * sway);
    const y = (this.tall ? 756 : by) + (still ? 0 : Math.sin(t * 0.9) * 1.3);
    const [lx, ly] = places.boat.lantern;
    gl.uniform4f(at.uBoatAt, x, y, bw * size, bh * size);
    gl.uniform1f(at.uBoatWater, (places.boat.water - by) * size);
    gl.uniform3f(at.uLantern, x + (lx - bx) * size, y + (ly - by - 7) * size, 6 * size);

    gl.uniform1f(at.uTime, t);
    gl.uniform2f(at.uShift, this.shift[0], this.shift[1]);
    gl.uniform1f(at.uLit, part(OPENING.rooms));
    gl.uniform4f(at.uOpen, this.clock < 0 ? 0 : Math.min(1, (this.clock + 0.02) / OPENING.ink[1]), part(OPENING.thin), part(OPENING.lines), part(OPENING.wash));
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    return !still && this.clock >= 0;
  }

  dispose({ gl }: Surface) {
    if (this.program) gl.deleteProgram(this.program);
    this.textures.forEach((texture) => gl.deleteTexture(texture));
    gl.deleteTexture(this.lightsTexture);
    this.program = this.lightsTexture = this.lights = this.view = null;
    this.textures = [];
  }

  private place({ gl, width, height, ratio, canvas }: Surface) {
    const { at } = this;
    if (this.view && this.placed[0] === canvas.width && this.placed[1] === canvas.height) return;
    this.placed[0] = canvas.width;
    this.placed[1] = canvas.height;
    const lake = this.options.lake();
    const view = camera(width, height, lake);
    // A phone's address bar can turn a barely tall screen into a barely wide one: keep the painting we loaded.
    view.tall = this.tall;
    this.view = view;
    const w = width / view.scale;
    const h = height / view.scale;
    gl.uniform4f(at.uView, view.x, view.y, w, h);
    gl.uniform4f(at.uFrontAt, view.x - 14, view.y + h - 246, w + 28, 250);
    // On short phones the sky slides down, so the moon stays clear of the logo.
    const { back, moon } = places[this.tall ? "tall" : "wide"];
    const down = this.tall ? Math.min(Math.max(0, view.y + LOGO / view.scale + MOON - moon[1]), Math.max(0, view.y - back[1])) : 0;
    gl.uniform4f(at.uBackAt, back[0], back[1] + down, back[2], back[3]);
    gl.uniform1f(at.uQuiet, this.tall ? view.y + h - lake / view.scale : 1e5);
    gl.uniform2f(at.uSize, canvas.width, canvas.height);
    gl.uniform2f(at.uDrop, this.drop[0] * ratio, this.drop[1] * ratio);
    this.options.onCamera(view);
  }

}
