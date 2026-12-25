"use client";
import { useEffect, useSyncExternalStore } from "react";
import Icon from "@/components/Icon";
import { menu } from "@/content/site";
import { onSoundChange, resumeSound, setSound, soundIsOn } from "@/lib/sound";

export default function SoundButton() {
  const on = useSyncExternalStore(onSoundChange, soundIsOn, () => false);
  useEffect(() => resumeSound(), []);
  return (
    <button type="button" className="menu-sound" aria-pressed={on} aria-label={menu.sound} onClick={() => setSound(!on)}>
      <Icon name={on ? "sound" : "mute"} size={24} />
    </button>
  );
}
