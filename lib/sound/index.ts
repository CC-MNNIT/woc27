// Sound for the whole site: effects and wind are made in code; the background music is public/audio/theme.mp3. See docs/credits.md
// Plays by default when the site opens (unless the visitor muted it before). If the browser blocks autoplay,
// it starts on the visitor's first interaction anywhere on the page.

import type { Mixer, Place, Sound } from "./mixer";

const KEY = "woc-sound";
const listeners = new Set<() => void>();
let on = false;
let place: Place = "page";
let context: AudioContext | null = null;
let mixer: Mixer | null = null;
let loading: Promise<void> | null = null;

export const soundIsOn = () => on;

export function onSoundChange(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

function set(value: boolean) {
  on = value;
  listeners.forEach((listener) => listener());
}

/** Call from a click or a key press: browsers refuse to start sound at any other time. */
export function setSound(value: boolean) {
  set(value);
  try {
    localStorage.setItem(KEY, value ? "on" : "off");
  } catch {
    // Private windows may refuse. The choice then lasts for this visit.
  }
  if (value) void start();
  else mixer?.rest();
}

function start() {
  if (mixer) {
    mixer.wake(place);
    return Promise.resolve();
  }
  // Made synchronously before anything is awaited, or Safari keeps it silent.
  context ??= new AudioContext();
  const ctx = context;
  void ctx.resume().catch(() => {});
  return (loading ??= import("./mixer").then((made) => {
    mixer = new made.Mixer(ctx);
    if (on) mixer.wake(place);
  }));
}

/** What someone chose last time: "on", "off", or null if they never did. */
export function rememberedSound() {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

/**
 * Starts sound immediately when the site opens (unless the visitor previously muted it).
 * If the browser blocks autoplay, resumes on the first click, tap, or key press.
 */
export function resumeSound() {
  if (rememberedSound() === "off") return () => {};
  if (!on) set(true);

  // Attempt immediate autoplay right away.
  try {
    void start();
  } catch {
    // Some browsers throw if AudioContext is created without a gesture.
  }

  // Fallback for browsers that suspend audio until the first user gesture.
  const stop = new AbortController();
  const abortIfRunning = () => {
    if (context?.state === "running") stop.abort();
  };
  context?.addEventListener("statechange", abortIfRunning, { signal: stop.signal });
  const unlock = (event: Event) => {
    if ((event.target as Element | null)?.closest?.(".gramophone") || !on) {
      stop.abort();
      return;
    }
    if (context?.state === "running") {
      stop.abort();
      return;
    }
    void start().then(abortIfRunning);
  };
  for (const kind of ["pointerdown", "pointerup", "keydown", "touchstart"]) {
    addEventListener(kind, unlock, { signal: stop.signal, passive: true });
  }
  abortIfRunning();
  return () => stop.abort();
}

/** Every place has its own background. */
export function soundPlace(next: Place) {
  place = next;
  if (on) mixer?.go(next);
}

/** Plays a short sound, if sound is on. */
export function play(sound: Sound) {
  if (!on) return;
  if (mixer) mixer.play(sound);
  // Turned on a moment ago, by the same click
  else void loading?.then(() => on && mixer?.play(sound));
}
