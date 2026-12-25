"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { registerSection } from "@/content/registration";
import { findEvent } from "@/lib/registration/draft";
import { focusStep, showDone } from "@/lib/registration/open";
import type { Receipt } from "@/lib/registration/rules";
import { clearDraft } from "@/lib/registration/saved";
import { getLit, lightWindow } from "@/lib/registration/windows";
import SignedName from "./SignedName";

const { buttons, done } = registerSection;

/** To the castle in full daylight, where only the teams' own windows are lit. */
const seeWindow = () => document.querySelector(".dawn")?.scrollIntoView();

/** After registering. Everything a team needs is readable at once. The pen, the seal and the window only decorate it. */
export default function Done({ receipt, canRegister }: { receipt: Receipt; canRegister: boolean }) {
  // Written only just after registering, not when the page is opened again.
  const [write] = useState(() => getLit().waiting !== null);
  const whatsapp = done.whatsappLinks[receipt.event];

  const arrived = useRef(!write);
  useLayoutEffect(() => {
    if (arrived.current) return;
    arrived.current = true;
    showDone();
  }, []);

  return (
    <div className="book book-done">
      <div className="page">
        <h2 id="register-step" tabIndex={-1}>
          {done.title}
        </h2>
        <SignedName name={receipt.team} event={findEvent(receipt.event)!.name} write={write} onSigned={lightWindow} />
      </div>
      <div className="page">
        <p>
          {done.idLabel}
          <strong className="team-id">{receipt.teamId}</strong>
        </p>
        <p id="register-note">{done.note}</p>
        <p className="window-line">
          {done.window}{" "}
          <button type="button" className="text-button" onClick={seeWindow}>
            {done.seeWindow}
          </button>
        </p>
        <p className="book-actions">
          {whatsapp && (
            <a className="button" href={whatsapp} target="_blank" rel="noreferrer">
              {done.whatsapp}
            </a>
          )}
          {canRegister && (
            <button type="button" className="text-button" onClick={() => (clearDraft(), focusStep())}>
              {buttons.another}
            </button>
          )}
        </p>
      </div>
    </div>
  );
}
