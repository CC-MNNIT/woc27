"use client";
import { type KeyboardEvent, useEffect, useState } from "react";
import { logOut } from "@/app/organisers/actions";
import type { organisersPage } from "@/content/organisers";
import type { EventId } from "@/content/types";
import type { ListedTeam } from "@/db/queries/organisers";
import { matches } from "@/lib/organisers/search";

type Text = typeof organisersPage;
type Props = { text: Text; events: { id: EventId; name: string; teams: ListedTeam[] }[]; msLeft: number };

// Searching happens here in the browser, so names and emails never end up in an address or a server log.
export default function Registrations({ text, events, msLeft }: Props) {
  const [open, setOpen] = useState(events[0].id);
  const [query, setQuery] = useState("");

  // Clears the screen when the login ends. Checks the clock, because timers stop while a laptop sleeps.
  useEffect(() => {
    const end = Date.now() + msLeft + 1000;
    const timer = setInterval(() => Date.now() > end && window.location.reload(), 10_000);
    return () => clearInterval(timer);
  }, [msLeft]);

  const lists = events.map((event) => ({ ...event, found: event.teams.filter((team) => matches(team, query)) }));
  const current = lists.find((event) => event.id === open)!;
  const count = current.teams.length;
  const total = count === 1 ? text.teams.one : text.teams.many.replace("{count}", String(count));

  function moveTab(key: KeyboardEvent) {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[key.key];
    if (!step) return;
    const next = events[(events.findIndex((event) => event.id === open) + step + events.length) % events.length];
    setOpen(next.id);
    document.getElementById(`tab-${next.id}`)?.focus();
  }

  return (
    <>
      <header className="organisers-top">
        <h1>{text.title}</h1>
        <form action={logOut}>
          <button className="organisers-plain">{text.logOut}</button>
        </form>
      </header>

      <div className="organisers-tabs" role="tablist" aria-label={text.events}>
        {lists.map((event) => (
          <button
            key={event.id}
            type="button"
            role="tab"
            id={`tab-${event.id}`}
            aria-selected={event.id === open}
            aria-controls="teams"
            tabIndex={event.id === open ? 0 : -1}
            onClick={() => setOpen(event.id)}
            onKeyDown={moveTab}
          >
            {event.name} <span>{event.found.length}</span>
          </button>
        ))}
      </div>

      <section id="teams" role="tabpanel" aria-labelledby={`tab-${open}`}>
        <div className="organisers-tools">
          <div>
            <label htmlFor="search">{text.search}</label>
            <input
              id="search"
              type="search"
              autoComplete="off"
              spellCheck={false}
              aria-describedby="search-hint"
              value={query}
              onChange={(change) => setQuery(change.target.value)}
            />
            <p id="search-hint">{text.searchHint}</p>
          </div>
          {/* Plain links, because these are files, not pages. */}
          {/* oxlint-disable-next-line nextjs/no-html-link-for-pages */}
          <a className="button" href="/organisers/excel">
            {text.downloadExcel}
          </a>
          <a className="organisers-plain" href={`/organisers/csv/${open}`}>
            {text.downloadCsv.replace("{event}", current.name)}
          </a>
        </div>

        <output className="organisers-count" htmlFor="search">
          {query.trim() ? text.found.replace("{found}", String(current.found.length)).replace("{count}", String(count)) : total}
        </output>
        {current.found.length === 0 && <p>{count === 0 ? text.empty : text.noMatch}</p>}
        <ul className="organisers-teams">
          {current.found.map((team) => (
            <TeamItem key={team.teamId} team={team} text={text} />
          ))}
        </ul>
      </section>
    </>
  );
}

function TeamItem({ team, text }: { team: ListedTeam; text: Text }) {
  return (
    <li>
      <h2>
        <span>{team.teamId}</span> {team.name}
      </h2>
      <p>
        <b>{text.status[team.status] ?? team.status}</b>
        {team.psNumber != null && (
          <b>
            {text.ps} {String(team.psNumber).padStart(2, "0")}
          </b>
        )}
        {text.registered} {team.registered}
      </p>
      {team.abstract && (
        <p>
          <b>{text.abstract.label}:</b>{" "}
          <a href={team.abstract.driveUrl} target="_blank" rel="noopener noreferrer">
            {text.abstract.drive}
          </a>{" "}
          ({team.abstract.updatedAt})
        </p>
      )}
      {team.final && (
        <p>
          <b>{text.final.label}:</b>{" "}
          <a href={team.final.pptUrl} target="_blank" rel="noopener noreferrer">
            {text.final.ppt}
          </a>
          {team.final.liveUrl && (
            <>
              {" · "}
              <a href={team.final.liveUrl} target="_blank" rel="noopener noreferrer">
                {text.final.live}
              </a>
            </>
          )}{" "}
          ({team.final.updatedAt})
        </p>
      )}
      <ul>
        {team.members.map((member, i) => {
          const state = member.declined ? "declined" : member.verified === false ? "pending" : "verified";
          return (
            <li key={member.collegeEmail}>
              <span>
                {member.name}
                {i === 0 && <b>{text.leader}</b>}
                {" · "}
                {text.memberStatus[state]}
              </span>
              <a href={`mailto:${member.collegeEmail}`}>{member.collegeEmail}</a>
              <a href={`mailto:${member.personalEmail}`}>{member.personalEmail}</a>
              <a href={`tel:+91${member.phone}`}>{member.phone}</a>
              <span>{text.year[member.year] ?? member.year}</span>
              {member.codeforces && (
                <span>
                  {text.codeforces}: {member.codeforces}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </li>
  );
}
