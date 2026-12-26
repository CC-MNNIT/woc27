"use client";

import { useEffect, useSyncExternalStore } from "react";
import { menu } from "@/content/site";
import { onSoundChange, resumeSound, setSound, soundIsOn } from "@/lib/sound";

/** Vintage brass-and-mahogany gramophone fixed in the bottom corner that toggles site sound on/off. */
export default function Gramophone() {
  const on = useSyncExternalStore(onSoundChange, soundIsOn, () => false);
  useEffect(() => resumeSound(), []);

  const label = on ? menu.soundOff : menu.soundOn;

  return (
    <button
      type="button"
      className="gramophone"
      data-playing={on || undefined}
      aria-pressed={on}
      aria-label={label}
      title={label}
      onClick={() => setSound(!on)}
    >
      <span className="gramo-glow" aria-hidden="true" />
      <span className="gramo-notes" aria-hidden="true">
        <span className="gramo-note gramo-note-1">♪</span>
        <span className="gramo-note gramo-note-2">♫</span>
        <span className="gramo-note gramo-note-3">♪</span>
      </span>

      <svg
        className="gramo-svg"
        viewBox="0 0 88 92"
        width="76"
        height="80"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="gramo-brass" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffe194" />
            <stop offset="48%" stopColor="#d8a777" />
            <stop offset="100%" stopColor="#8c5a2b" />
          </linearGradient>
          <linearGradient id="gramo-horn-in" x1="15%" y1="10%" x2="85%" y2="90%">
            <stop offset="0%" stopColor="#5a321a" />
            <stop offset="65%" stopColor="#2c170f" />
            <stop offset="100%" stopColor="#16131d" />
          </linearGradient>
          <linearGradient id="gramo-wood" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#82403b" />
            <stop offset="55%" stopColor="#5b2826" />
            <stop offset="100%" stopColor="#3c1a1b" />
          </linearGradient>
        </defs>

        {/* Ground shadow */}
        <ellipse cx="42" cy="86" rx="31" ry="4.5" fill="rgb(12 8 18 / 0.55)" />

        {/* Wooden plinth base */}
        <rect x="13" y="64" width="56" height="19" rx="3" fill="url(#gramo-wood)" stroke="#16131d" strokeWidth="2" />
        <rect x="9" y="79" width="64" height="6" rx="2" fill="#411c1e" stroke="#16131d" strokeWidth="2" />
        <rect x="13" y="61" width="56" height="4.5" rx="1.5" fill="#9a5649" stroke="#16131d" strokeWidth="1.8" />
        {/* Brass nameplate & feet accents */}
        <rect x="33" y="70" width="16" height="6" rx="1" fill="url(#gramo-brass)" stroke="#16131d" strokeWidth="1.3" />
        <circle cx="21" cy="73" r="2.2" fill="#d8a777" stroke="#16131d" strokeWidth="1.1" />
        <circle cx="61" cy="73" r="2.2" fill="#d8a777" stroke="#16131d" strokeWidth="1.1" />
        {/* Crank handle on right side */}
        <path d="M69 72h5.5v-5h3.5" stroke="#d8a777" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />

        {/* Turntable platter & spinning vinyl record */}
        <g className="gramo-record">
          <ellipse cx="38" cy="59" rx="21" ry="5.6" fill="#201c28" stroke="#16131d" strokeWidth="1.8" />
          <ellipse cx="38" cy="58.4" rx="16.5" ry="4.1" fill="none" stroke="rgb(233 220 192 / 0.22)" strokeWidth="0.9" />
          <ellipse cx="38" cy="58.4" rx="12" ry="2.9" fill="none" stroke="rgb(233 220 192 / 0.22)" strokeWidth="0.9" />
          {/* Moving glint arc so rotation is unmistakably visible */}
          <path className="gramo-glint" d="M27 57.5 A11.5 2.9 0 0 1 36 55.6" stroke="#ffce6b" strokeWidth="1.5" strokeLinecap="round" />
          <ellipse cx="38" cy="58.2" rx="6.2" ry="1.8" fill="#d8a777" stroke="#16131d" strokeWidth="1" />
          <circle cx="38" cy="57.7" r="1.4" fill="#16131d" />
        </g>

        {/* Brass elbow arm holding the horn */}
        <g className="gramo-horn">
          <path
            d="M58 60v-8c0-5 2-9 6-12"
            stroke="url(#gramo-brass)"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M58 60v-8c0-5 2-9 6-12"
            stroke="#16131d"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.45"
          />

          {/* Morning-glory brass horn */}
          <path
            d="M59 41 C54 34, 42 29, 25 26 C18 25, 16 18, 22 12 C28 6, 40 6, 48 13 C57 21, 63 32, 65 40 Z"
            fill="url(#gramo-brass)"
            stroke="#16131d"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Horn mouth opening */}
          <ellipse
            cx="28"
            cy="21"
            rx="12.5"
            ry="18"
            transform="rotate(-24 28 21)"
            fill="url(#gramo-horn-in)"
            stroke="#16131d"
            strokeWidth="2"
          />
          {/* Inner brass flute ribs */}
          <path d="M29 9 C38 15, 48 25, 57 36" stroke="#16131d" strokeWidth="1.2" opacity="0.4" />
          <path d="M21 15 C32 20, 44 27, 57 37" stroke="#ffe194" strokeWidth="1.2" opacity="0.45" />
          <path d="M19 26 C31 28, 43 32, 57 39" stroke="#16131d" strokeWidth="1.2" opacity="0.35" />
        </g>

        {/* Pivoting tonearm + needle */}
        <g className="gramo-arm">
          <circle cx="58" cy="60" r="3.4" fill="url(#gramo-brass)" stroke="#16131d" strokeWidth="1.4" />
          <path d="M58 60 L44 55.5 L42 57.5" stroke="#e9dcc0" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="42" cy="57.8" r="2.1" fill="#d8a777" stroke="#16131d" strokeWidth="1.2" />
        </g>

        {/* Subtle muted slash when sound is off */}
        {!on && (
          <path
            d="M15 80 L70 12"
            stroke="#e9dcc0"
            strokeWidth="2.6"
            strokeLinecap="round"
            opacity="0.72"
            className="gramo-slash"
          />
        )}
      </svg>
    </button>
  );
}
