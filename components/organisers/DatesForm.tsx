"use client";
import { startTransition, useActionState } from "react";
import { saveDates } from "@/app/organisers/actions";
import type { organisersPage } from "@/content/organisers";
import { isDay, type Schedule, SCHEDULE_GROUPS, type ScheduleKey, toIndiaInput } from "@/lib/teams/dates";

/** Every date of the site, by event: one row for each, with its start and its end side by side. */
export default function DatesForm({ text, schedule }: { text: typeof organisersPage.dates; schedule: Schedule }) {
  const [message, action, waiting] = useActionState(saveDates, "");

  const field = (key: ScheduleKey, name: string, caption?: string) => (
    <label key={key}>
      {caption && <span>{caption}</span>}
      <input
        type={isDay(key) ? "date" : "datetime-local"}
        name={key}
        aria-label={caption ? `${name}: ${caption}` : name}
        aria-describedby={text.notes[key] && `${key}-note`}
        defaultValue={toIndiaInput(schedule[key]).slice(0, isDay(key) ? 10 : undefined)}
        required
      />
    </label>
  );

  return (
    <section className="organisers-dates" aria-labelledby="dates-heading">
      <h2 id="dates-heading">{text.heading}</h2>
      <p>{text.intro}</p>
      <form
        action={action}
        onSubmit={(event) => {
          // Sent from here, because React empties a form after its action, and with it what was typed next to a wrong date.
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          startTransition(() => action(form));
        }}
      >
        {(Object.keys(SCHEDULE_GROUPS) as (keyof typeof SCHEDULE_GROUPS)[]).map((group) => (
          <fieldset key={group}>
            <legend>{text.groups[group]}</legend>
            {SCHEDULE_GROUPS[group].map(([from, to]) => {
              const name = text.rows[from];
              const [start, end] = isDay(from) ? [text.firstDay, text.lastDay] : from === "devjamRound2Starts" ? [text.starts, text.ends] : [text.opens, text.closes];
              return (
                <div key={from}>
                  <p>
                    {name}
                    {text.notes[from] && <small id={`${from}-note`}>{text.notes[from]}</small>}
                  </p>
                  {field(from, name, to && start)}
                  {to && field(to, name, end)}
                </div>
              );
            })}
          </fieldset>
        ))}
        <div className="organisers-save">
          <button className="button" disabled={waiting}>
            {waiting ? text.saving : text.save}
          </button>
          <output>{message}</output>
        </div>
      </form>
    </section>
  );
}
