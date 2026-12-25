"use client";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useSyncExternalStore } from "react";
import { registerSection } from "@/data/site";
import { phaseAt, untilNextPhase, type Phase } from "@/lib/registration/dates";
import { isEventId } from "@/lib/registration/draft";
import { getSaved, preselect, serverSaved, subscribe } from "@/lib/registration/saved";
import Done from "./Done";
import RegisterForm from "./RegisterForm";

export type ProblemTitle = { number: number; title: string };

/** Shows the form, or why there is no form. The page is built once for everyone, so only the browser knows the time. */
export default function RegisterBook({ problems, pretendNow }: { problems: ProblemTitle[]; pretendNow: number | null }) {
  const phase = usePhase(pretendNow);
  const { receipt } = useSyncExternalStore(subscribe, getSaved, serverSaved);

  const open = phase === "open";

  return (
    <>
      <Suspense>
        <EventFromLink />
      </Suspense>
      {receipt && <Done receipt={receipt} canRegister={open} />}
      {!receipt && open && <RegisterForm problems={problems} />}
      {!receipt && !open && <Notice phase={phase} />}
    </>
  );
}

function Notice({ phase }: { phase: Phase | null }) {
  return (
    <div className="book book-shut">
      <h2>{registerSection.title}</h2>
      {phase === "closed" ? (
        <p className="notice">{registerSection.closed}</p>
      ) : (
        <>
          <p className="notice">{registerSection.notOpen}</p>
          <p>{registerSection.closes}</p>
        </>
      )}
      <noscript>
        <p>{registerSection.noScript}</p>
      </noscript>
    </div>
  );
}

/** Before, open or closed. Null in the built page. Changes by itself when the moment comes. */
function usePhase(pretendNow: number | null) {
  return useSyncExternalStore<Phase | null>(
    (changed) => {
      let timer: ReturnType<typeof setTimeout>;
      const wait = () => {
        const left = pretendNow === null ? untilNextPhase(Date.now()) : null;
        if (left === null) return;
        // Browsers can't wait longer than about 24 days in one go.
        timer = setTimeout(() => (changed(), wait()), Math.min(left, 2 ** 31 - 1));
      };
      wait();
      return () => clearTimeout(timer);
    },
    () => phaseAt(pretendNow ?? Date.now()),
    () => null,
  );
}

/** Selects the event in a link such as /?event=devjam#register, then takes it out of the address. */
function EventFromLink() {
  const event = useSearchParams().get("event");
  const pathname = usePathname();
  useEffect(() => {
    if (!isEventId(event)) return;
    preselect(event);
    const rest = new URLSearchParams(window.location.search);
    rest.delete("event");
    window.history.replaceState(null, "", `${pathname}${rest.size ? `?${rest}` : ""}${window.location.hash}`);
  }, [event, pathname]);
  return null;
}
