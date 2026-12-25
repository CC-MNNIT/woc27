// Sound for the whole site: effects and wind are made in code; the background music is public/audio/theme.mp3. See docs/credits.md
// It is off until someone breaks the seal or presses the sound button, and the choice is remembered.

import type { Mixer, Place, Sound } from "./mixer";

const KEY = "woc-sound";
const listeners = new Set<() => void>();
let on = false;
let place: Place = "page";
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
  // Made inside the click, before anything is awaited, or Safari keeps it silent.
  const context = new AudioContext();
  return (loading ??= import("./mixer").then((made) => {
    mixer = new made.Mixer(context);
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

/** Someone who had sound on last time gets it back at their first click or key press on this visit. */
export function resumeSound() {
  if (rememberedSound() !== "on" || on) return () => {};
  set(true);
  const stop = new AbortController();
  const go = () => {
    stop.abort();
    if (on) void start();
  };
  for (const kind of ["pointerup", "keydown"]) addEventListener(kind, go, { signal: stop.signal });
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
