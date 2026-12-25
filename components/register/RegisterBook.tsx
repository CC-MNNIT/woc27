"use client";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useSyncExternalStore } from "react";
import { CLOSES_AT, daysUntil, OPENS_AT, phaseAt, untilNextDay, untilNextPhase, type Phase } from "@/lib/registration/dates";
import { isEventId } from "@/lib/registration/draft";
import { getSaved, preselect, serverSaved, subscribe } from "@/lib/registration/saved";
import Done from "./Done";
import RegisterForm from "./RegisterForm";
import ShutBook from "./ShutBook";

export type ProblemTitle = { number: number; title: string };

/** Shows the form, or why there is no form. The page is built once for everyone, so only the browser knows the time. */
export default function RegisterBook({ problems, pretendNow }: { problems: ProblemTitle[]; pretendNow: number | null }) {
  const { phase, days, lastDay } = useClock(pretendNow);
  const { receipt } = useSyncExternalStore(subscribe, getSaved, serverSaved);

  const open = phase === "open";

  return (
    <>
      <Suspense>
        <EventFromLink />
      </Suspense>
      {receipt && <Done receipt={receipt} canRegister={open} />}
      {!receipt && open && <RegisterForm problems={problems} lastDay={lastDay} />}
      {!receipt && !open && <ShutBook phase={phase} days={days} />}
    </>
  );
}

type Clock = { phase: Phase | null; days: number | null; lastDay: boolean };

/**
 * The phase, and how many days are left before it opens. The built page has neither, because it is the same for everyone
 * and every day. Both change by themselves when the moment comes, at midnight in India at the latest.
 */
function useClock(pretendNow: number | null): Clock {
  const now = useSyncExternalStore(
    (changed) => {
      if (pretendNow !== null) return () => {};
      let timer: ReturnType<typeof setTimeout>;
      const wait = () => {
        clearTimeout(timer);
        const time = Date.now();
        timer = setTimeout(tick, Math.min(untilNextPhase(time) ?? Infinity, untilNextDay(time)));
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
  const [phase, days] = now?.split(" ") ?? [];
  return { phase: (phase as Phase) ?? null, days: days ? Number(days) : null, lastDay: phase === "open" && days === "0" };
}

/** As text, so React can see whether anything changed. The days are until it opens, and then until it closes. */
const clockAt = (time: number) => {
  const phase = phaseAt(time);
  return `${phase} ${daysUntil(time, phase === "before" ? OPENS_AT : CLOSES_AT)}`;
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
