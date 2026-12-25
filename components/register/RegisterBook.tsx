"use client";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useSyncExternalStore } from "react";
import { CLOSES_AT, daysUntil, phaseAt, untilClosed, untilNextDay, type Phase } from "@/lib/registration/dates";
import { isEventId } from "@/lib/registration/draft";
import { getSaved, preselect, serverSaved, subscribe } from "@/lib/registration/saved";
import Done from "./Done";
import RegisterForm from "./RegisterForm";
import ShutBook from "./ShutBook";

export type ProblemTitle = { number: number; title: string };

/** Shows the form, or why there is no form. The page is built once for everyone, so only the browser knows the time. */
export default function RegisterBook({ problems, pretendNow }: { problems: ProblemTitle[]; pretendNow: number | null }) {
  const { phase, lastDay } = useClock(pretendNow);
  const { receipt, opened } = useSyncExternalStore(subscribe, getSaved, serverSaved);

  const open = phase === "open";
  const shut = !receipt && !(open && opened);

  return (
    <>
      <Suspense>
        <EventFromLink />
      </Suspense>
      {receipt && <Done receipt={receipt} canRegister={open} />}
      {!receipt && !shut && <RegisterForm problems={problems} lastDay={lastDay} />}
      {shut && <ShutBook closed={phase === "closed"} />}
    </>
  );
}

type Clock = { phase: Phase | null; lastDay: boolean };

/**
 * Whether registration is open, and whether this is its last day. The built page knows neither, because it is the same for
 * everyone and every day. Both change by themselves when the moment comes.
 */
function useClock(pretendNow: number | null): Clock {
  const now = useSyncExternalStore(
    (changed) => {
      if (pretendNow !== null) return () => {};
      let timer: ReturnType<typeof setTimeout>;
      const wait = () => {
        clearTimeout(timer);
        const time = Date.now();
        timer = setTimeout(tick, Math.min(untilClosed(time) ?? Infinity, untilNextDay(time)));
      };
      const tick = () => (changed(), wait());
      wait();
      // A sleeping laptop or phone doesn't count the time.
      document.addEventListener("visibilitychange", tick);
      return () => {
        clearTimeout(timer);
        document.removeEventListener("visibilitychange", tick);
      };
    },
    () => clockAt(pretendNow ?? Date.now()),
    () => null,
  );
  return { phase: now === "last day" ? "open" : now, lastDay: now === "last day" };
}

/** As text, so React can see whether anything changed. */
const clockAt = (time: number): Phase | "last day" => {
  const phase = phaseAt(time);
  return phase === "open" && daysUntil(time, CLOSES_AT) === 0 ? "last day" : phase;
};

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
