"use client";
import { registerSection } from "@/data/site";
import { findEvent } from "@/lib/registration/draft";
import { focusStep } from "@/lib/registration/open";
import { fill, type Receipt } from "@/lib/registration/rules";
import { clearDraft } from "@/lib/registration/saved";

const { buttons, done } = registerSection;

export default function Done({ receipt, canRegister }: { receipt: Receipt; canRegister: boolean }) {
  const whatsapp = done.whatsappLinks[receipt.event];
  return (
    <div className="book book-done">
      <div className="page">
        <h2 id="register-step" tabIndex={-1}>
          {done.title}
        </h2>
        <p className="book-message">{fill(done.team, { team: receipt.team, event: findEvent(receipt.event)!.name })}</p>
      </div>
      <div className="page">
        <p>
          {done.idLabel}
          <strong className="team-id">{receipt.teamId}</strong>
        </p>
        <p>{done.note}</p>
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
