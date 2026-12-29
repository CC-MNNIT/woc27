"use client";
import { type KeyboardEvent, useEffect, useState, useTransition } from "react";
import { chooseMentor, logOut } from "@/app/organisers/actions";
import type { organisersPage } from "@/content/organisers";
import type { EventId } from "@/content/types";
import type { ListedMentor } from "@/db/queries/mentors";
import type { ListedTeam } from "@/db/queries/organisers";
import { matches } from "@/lib/organisers/search";
import type { Schedule } from "@/lib/teams/dates";
import { hasAbstract } from "@/lib/teams/rules";
import AdminsPanel from "./AdminsPanel";
import DatesForm from "./DatesForm";
import MentorsPanel from "./MentorsPanel";

type Text = typeof organisersPage;
type EventList = { id: EventId; name: string; teams: ListedTeam[] };
type Props = {
  text: Text;
  events: EventList[];
  mentors: ListedMentor[];
  schedule: Schedule;
  admins: string[];
  msLeft: number;
  stackNames: Record<string, string>;
};
type Tab = EventId | "mentors" | "dates" | "admins";
type Filter = "all" | "confirmed" | "pending" | "abstract" | "noAbstract" | "final" | "noFinal" | "noMentor";

const PROJECT: EventId[] = ["devjam", "turing"];
const FILTERS: Record<Filter, (team: ListedTeam) => boolean> = {
  all: () => true,
  confirmed: (t) => t.status === "confirmed",
  pending: (t) => t.status === "pending",
  abstract: (t) => Boolean(t.abstract),
  noAbstract: (t) => !t.abstract,
  final: (t) => Boolean(t.final),
  noFinal: (t) => !t.final,
  noMentor: (t) => !t.mentorId,
};

// Searching and filtering happen here in the browser, so names and emails never end up in an address or a server log.
export default function Registrations({ text, events, mentors, schedule, admins, msLeft, stackNames }: Props) {
  const [open, setOpen] = useState<Tab>(events[0].id);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [stack, setStack] = useState("");
  const [copied, setCopied] = useState("");

  // Clears the screen when the login ends. Checks the clock, because timers stop while a laptop sleeps.
  useEffect(() => {
    const end = Date.now() + msLeft + 1000;
    const timer = setInterval(() => Date.now() > end && window.location.reload(), 10_000);
    return () => clearInterval(timer);
  }, [msLeft]);

  const tabs: { id: Tab; label: string; count?: number }[] = [
    ...events.map((e) => ({ id: e.id, label: e.name, count: e.teams.length })),
    { id: "mentors", label: text.tabs.mentors, count: mentors.length },
    { id: "dates", label: text.tabs.dates },
    { id: "admins", label: text.tabs.admins, count: admins.length },
  ];

  function moveTab(key: KeyboardEvent) {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[key.key];
    if (!step) return;
    const next = tabs[(tabs.findIndex((t) => t.id === open) + step + tabs.length) % tabs.length];
    setOpen(next.id);
    document.getElementById(`tab-${next.id}`)?.focus();
  }

  const all = events.flatMap((e) => e.teams);
  const project = events.filter((e) => PROJECT.includes(e.id)).flatMap((e) => e.teams);
  const summary = [
    [all.length, text.summary.teams],
    [all.filter(FILTERS.confirmed).length, text.summary.confirmed],
    [project.filter(FILTERS.abstract).length, text.summary.abstracts],
    [project.filter(FILTERS.final).length, text.summary.finals],
    [project.filter((t) => t.mentorId).length, text.summary.mentored],
  ] as const;

  const current = events.find((e) => e.id === open);
  const isProject = current ? PROJECT.includes(current.id) : false;
  const filters = (Object.keys(FILTERS) as Filter[]).filter(
    (f) => (isProject || !["abstract", "noAbstract", "final", "noFinal", "noMentor"].includes(f)) && (!/abstract/i.test(f) || (current && hasAbstract(current.id))),
  );
  const searched = current ? current.teams.filter((team) => matches(team, query)) : [];
  const byStack = current?.id === "devjam" && stack ? searched.filter((t) => t.stack?.tags.includes(stack)) : searched;
  const shown = byStack.filter(FILTERS[filter]);
  const mentorName = new Map(mentors.map((m) => [m.id, m.name]));

  async function copyEmails() {
    const emails = [...new Set(shown.flatMap((t) => t.members.map((m) => m.collegeEmail)))];
    try {
      await navigator.clipboard.writeText(emails.join(", "));
      setCopied(text.copied.replace("{count}", String(emails.length)));
    } catch {
      setCopied(text.copyFailed);
    }
    setTimeout(() => setCopied(""), 2500);
  }

  return (
    <>
      <header className="organisers-top">
        <h1>{text.title}</h1>
        <dl className="organisers-summary">
          {summary.map(([count, label]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{count}</dd>
            </div>
          ))}
        </dl>
        <form action={logOut}>
          <button className="organisers-plain">{text.logOut}</button>
        </form>
      </header>

      <div className="organisers-tabs" role="tablist" aria-label={text.events}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`tab-${tab.id}`}
            aria-selected={tab.id === open}
            aria-controls="organisers-panel"
            tabIndex={tab.id === open ? 0 : -1}
            onClick={() => (setOpen(tab.id), setFilter("all"), setStack(""))}
            onKeyDown={moveTab}
          >
            {tab.label} {tab.count !== undefined && <span>{tab.count}</span>}
          </button>
        ))}
      </div>

      <section id="organisers-panel" role="tabpanel" aria-labelledby={`tab-${open}`}>
        {open === "dates" && <DatesForm text={text.dates} schedule={schedule} />}
        {open === "admins" && <AdminsPanel text={text.admins} admins={admins} />}
        {open === "mentors" && <MentorsPanel
            text={text}
            mentors={mentors}
            teams={project}
            stackNames={stackNames}
            eventNames={Object.fromEntries(events.filter((e) => PROJECT.includes(e.id)).map((e) => [e.id, e.name]))}
          />}
        {current && (
          <>
            <div className="organisers-tools">
              <div className="organisers-search">
                <label htmlFor="search">{text.search}</label>
                <input
                  id="search"
                  type="search"
                  autoComplete="off"
                  spellCheck={false}
                  placeholder={text.searchHint}
                  value={query}
                  onChange={(change) => setQuery(change.target.value)}
                />
              </div>
              {current.id === "devjam" && (
                <div>
                  <label htmlFor="stack">{text.stackFilter}</label>
                  <select id="stack" value={stack} onChange={(e) => setStack(e.target.value)}>
                    <option value="">{text.anyStack}</option>
                    {Object.entries(stackNames).map(([id, name]) => (
                      <option key={id} value={id}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div className="organisers-files">
                {/* Plain links, because these are files, not pages. */}
                {/* oxlint-disable-next-line nextjs/no-html-link-for-pages */}
                <a className="organisers-plain" href="/organisers/excel">
                  {text.downloadExcel}
                </a>
                <a className="organisers-plain" href={`/organisers/csv/${current.id}`}>
                  {text.downloadCsv.replace("{event}", current.name)}
                </a>
              </div>
              <fieldset className="organisers-chips">
                <legend className="sr-only">{text.filters.label}</legend>
                {filters.map((f) => (
                  <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}>
                    {text.filters[f]} <span>{byStack.filter(FILTERS[f]).length}</span>
                  </button>
                ))}
                {shown.length > 0 && (
                  <button type="button" className="organisers-copy" onClick={copyEmails}>
                    {copied || text.copyEmails.replace("{count}", String(shown.length))}
                  </button>
                )}
              </fieldset>
            </div>

            <output className="organisers-count" htmlFor="search">
              {text.found.replace("{found}", String(shown.length)).replace("{count}", String(current.teams.length))}
            </output>
            {shown.length === 0 && <p>{current.teams.length === 0 ? text.empty : text.noMatch}</p>}
            <ul className="organisers-teams">
              {shown.map((team) => (
                <TeamItem
                  key={team.teamId}
                  team={team}
                  text={text}
                  mentors={isProject ? mentors.filter((m) => m.events.includes(current.id)) : null}
                  mentorName={team.mentorId ? mentorName.get(team.mentorId) : undefined}
                  stackNames={stackNames}
                />
              ))}
            </ul>
          </>
        )}
      </section>
    </>
  );
}

function Link({ label, href }: { label: string; href: string }) {
  return (
    <div className="organisers-link">
      <dt>{label}</dt>
      <dd>
        <a href={href} target="_blank" rel="noopener noreferrer" title={href}>
          {href.replace(/^https?:\/\/(www\.)?/, "")}
        </a>
      </dd>
    </div>
  );
}

type ItemProps = {
  team: ListedTeam;
  text: Text;
  mentors: ListedMentor[] | null;
  mentorName?: string;
  stackNames: Record<string, string>;
};

function TeamItem({ team, text, mentors, mentorName, stackNames }: ItemProps) {
  const [saving, startSaving] = useTransition();
  const [problem, setProblem] = useState("");
  const links = [
    team.abstract && { label: text.links.abstract, href: team.abstract.driveUrl },
    team.final && { label: text.links.ppt, href: team.final.pptUrl },
    team.final && { label: text.links.code, href: team.final.repoUrl },
    team.final?.liveUrl && { label: text.links.live, href: team.final.liveUrl },
  ].filter((link): link is { label: string; href: string } => Boolean(link && link.href));

  return (
    <li>
      <div className="organisers-team-head">
        <h2>
          <span>{team.teamId}</span> {team.name}
        </h2>
        <span className={`organisers-pill organisers-pill-${team.status}`}>{text.status[team.status] ?? team.status}</span>
        {team.psNumber != null && (
          <span className="organisers-pill">
            {text.ps} {String(team.psNumber).padStart(2, "0")}
          </span>
        )}
        {team.stack && (
          <span className="organisers-pill organisers-pill-stack">
            {(() => {
              const tags = team.stack.tags.map((tag) => stackNames[tag] ?? tag).join(" · ");
              return team.stack.tools ? text.stackTools.replace("{tags}", tags).replace("{tools}", team.stack.tools) : tags;
            })()}
          </span>
        )}
        <span className="organisers-when">
          {text.registered} {team.registered}
        </span>
      </div>

      {(links.length > 0 || mentors) && (
        <div className="organisers-team-work">
          {links.length > 0 && (
            <dl className="organisers-links">
              {links.map((link) => (
                <Link key={link.label} {...link} />
              ))}
            </dl>
          )}
          {mentors && (
            <label className="organisers-mentor">
              {text.mentorPick.label}
              <select
                value={team.mentorId ?? ""}
                disabled={saving}
                onChange={(e) => {
                  const id = e.target.value;
                  startSaving(async () => setProblem(await chooseMentor(team.teamId, id)));
                }}
              >
                <option value="">{text.mentorPick.none}</option>
                {mentors.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
                {team.mentorId && !mentors.some((m) => m.id === team.mentorId) && (
                  <option value={team.mentorId}>{mentorName ?? team.mentorId}</option>
                )}
              </select>
              {team.mentorByHand && <small>{text.mentorPick.byHand}</small>}
              {problem && <small role="alert">{problem}</small>}
            </label>
          )}
        </div>
      )}

      <ul>
        {team.members.map((member, i) => {
          const state = member.declined ? "declined" : member.verified === false ? "pending" : "verified";
          return (
            <li key={member.collegeEmail} data-state={state}>
              <span>
                {member.name}
                {i === 0 && <b>{text.leader}</b>}
                <i>{text.memberStatus[state]}</i>
              </span>
              <a href={`mailto:${member.collegeEmail}`}>{member.collegeEmail}</a>
              <a href={`mailto:${member.personalEmail}`}>{member.personalEmail}</a>
              <a href={`https://wa.me/91${member.phone}`} target="_blank" rel="noopener noreferrer">
                {member.phone}
              </a>
              <span>{text.year[member.year] ?? member.year}</span>
              <span>
                {member.codeforces && `${text.codeforces}: ${member.codeforces}`}
                {member.github && (
                  <a href={`https://github.com/${member.github}`} target="_blank" rel="noreferrer">
                    {text.github}: {member.github}
                  </a>
                )}
              </span>
            </li>
          );
        })}
      </ul>
    </li>
  );
}
