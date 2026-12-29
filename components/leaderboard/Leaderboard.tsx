"use client";
import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type ReactNode } from "react";
import Banners from "@/components/leaderboard/Banners";
import Results from "@/components/leaderboard/Results";
import { events } from "@/content/events";
import { leaderboardPage } from "@/content/leaderboard-page";
import type { EventId, RankedTeam } from "@/content/types";

const { title, tabsLabel, waiting } = leaderboardPage;

// The open tab lives in the address, so /leaderboard#turing can be shared.
const onHashChange = (tell: () => void) => {
  window.addEventListener("hashchange", tell);
  return () => window.removeEventListener("hashchange", tell);
};
const eventInAddress = () => events.find((event) => `#${event.id}` === window.location.hash)?.id ?? events[0].id;

function openTab(id: EventId) {
  // Next.js keeps its own notes in the history entry. replaceState preserves them; a plain #link would not.
  window.history.replaceState(null, "", `#${id}`);
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}

/** `when` says for each event when its results can be expected. */
export default function Leaderboard({ results, when }: { results: Record<string, RankedTeam[]>; when: Record<EventId, ReactNode> }) {
  const open = useSyncExternalStore<EventId | null>(onHashChange, eventInAddress, () => null);
  const tabs = useRef<HTMLDivElement>(null);

  // Banners drop the first time their tab is seen, and just hang there after that.
  const [seen, setSeen] = useState<EventId[]>([]);
  useEffect(() => {
    if (open) return () => setSeen((before) => (before.includes(open) ? before : [...before, open]));
  }, [open]);

  const current = open ?? events[0].id;

  function onKeyDown(event: KeyboardEvent) {
    const at = events.findIndex(({ id }) => id === current);
    const next = { ArrowRight: at + 1, ArrowLeft: at - 1 + events.length, Home: 0, End: events.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const { id } = events[next % events.length];
    openTab(id);
    tabs.current?.querySelector<HTMLElement>(`#tab-${id}`)?.focus();
  }

  return (
    <>
      <div className="hall-head">
        <h1>{title}</h1>
        <div ref={tabs} role="tablist" tabIndex={-1} aria-label={tabsLabel} className="hall-tabs" onKeyDown={onKeyDown}>
          {events.map(({ id, name }) => (
            <button
              key={id}
              type="button"
              role="tab"
              id={`tab-${id}`}
              aria-controls={`results-${id}`}
              aria-selected={id === current}
              tabIndex={id === current ? 0 : -1}
              onClick={() => openTab(id)}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      {events.map(({ id, name }) => (
        // Until the script has run no panel is `hidden`: the stylesheet hides all but the first, and without
        // JavaScript it shows every one of them.
        <div
          key={id}
          role="tabpanel"
          id={`results-${id}`}
          aria-labelledby={`tab-${id}`}
          className="hall-panel"
          data-ready={open ? "" : undefined}
          data-seen={seen.includes(id) ? "" : undefined}
          hidden={open !== null && id !== open}
        >
          {results[id].length > 0 ? (
            <>
              <div className="hall-stage">
                <Banners teams={results[id]} />
              </div>
              <Results event={name} teams={results[id]} />
            </>
          ) : (
            <div className="hall-stage">
              <div className="hall-waiting">
                <h2>{waiting.title}</h2>
                <p>
                  {name} {waiting.noResults} {when[id]}
                </p>
              </div>
            </div>
          )}
        </div>
      ))}
    </>
  );
}
