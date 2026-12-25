// The numbers behind steady frames and fixed sharpness. Rules: docs/04-quality.md

const SHARPNESS = 1.5;
const LOWERED = 0.75;

/** Canvas pixels per CSS pixel. `lowered` is the one safety step. */
export function pixelRatio(screenRatio: number, lowered: boolean) {
  return Math.min(screenRatio, SHARPNESS) * (lowered ? LOWERED : 1);
}

/** Draw every nth screen refresh: every one at 60 to 100 Hz, every second at 120 and 144 Hz. */
export function refreshesPerFrame(refreshMs: number) {
  const hz = 1000 / refreshMs;
  return hz < 105 ? 1 : Math.max(2, Math.floor(hz / 60 + 0.1));
}

const SAMPLES = 30;

/** Works out the screen's refresh time from the gaps between animation frames. */
export class RefreshMeter {
  private gaps = new Float32Array(SAMPLES);
  private count = 0;
  every = 1;

  add(gapMs: number) {
    this.gaps[this.count++] = gapMs;
    if (this.count < SAMPLES) return;
    this.count = 0;
    // The quick quarter: late frames make gaps longer, but nothing makes them shorter than the screen allows.
    this.gaps.sort();
    this.every = refreshesPerFrame(this.gaps[SAMPLES >> 2]);
  }
}

const SLOW_FPS = 40;
const SLOW_SECONDS = 4;
const SETTLE_MS = 300;
const TRIAL_MS = 1000;
const WORTH_IT = 0.85;

/**
 * The one safety step. After 4 seconds in a row below 40 fps it asks for fewer pixels, measures for a second,
 * and keeps them only if frames got at least 15% quicker. Either way it never acts again in this scene.
 */
export class SafetyStep {
  private state: "watching" | "settling" | "trying" | "done" = "watching";
  private ms = 0;
  private frames = 0;
  private slowSeconds = 0;
  private slowMs = 0;
  private slowFrames = 0;

  /** Call after a pause, so the pause isn't counted as a slow frame. */
  resume() {
    this.ms = this.frames = this.slowSeconds = this.slowMs = this.slowFrames = 0;
  }

  /** Give it the time since the last drawn frame. */
  add(frameMs: number): "lower" | "restore" | null {
    if (this.state === "done") return null;
    this.ms += frameMs;
    this.frames++;

    if (this.state === "watching") {
      if (this.ms < 1000) return null;
      if ((this.frames * 1000) / this.ms < SLOW_FPS) {
        this.slowSeconds++;
        this.slowMs += this.ms;
        this.slowFrames += this.frames;
      } else {
        this.slowSeconds = this.slowMs = this.slowFrames = 0;
      }
      this.ms = this.frames = 0;
      if (this.slowSeconds < SLOW_SECONDS) return null;
      this.before = this.slowMs / this.slowFrames;
      this.state = "settling";
      return "lower";
    }

    if (this.state === "settling") {
      if (this.ms < SETTLE_MS) return null;
      this.ms = this.frames = 0;
      this.state = "trying";
      return null;
    }

    if (this.ms < TRIAL_MS) return null;
    this.state = "done";
    return this.ms / this.frames <= this.before * WORTH_IT ? null : "restore";
  }

  private before = 0;
}
