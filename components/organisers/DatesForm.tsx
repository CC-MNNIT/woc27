"use client";
import { useActionState } from "react";
import { saveDates } from "@/app/organisers/actions";
import type { organisersPage } from "@/content/organisers";
import { SCHEDULE_KEYS, type Schedule, toIndiaInput } from "@/lib/teams/dates";

export default function DatesForm({ text, schedule }: { text: typeof organisersPage.dates; schedule: Schedule }) {
  const [message, action, waiting] = useActionState(saveDates, "");

  return (
    <section className="organisers-dates" aria-labelledby="dates-heading">
      <h2 id="dates-heading">{text.heading}</h2>
      <p>{text.intro}</p>
      <form action={action}>
        {SCHEDULE_KEYS.map((key) => (
          <label key={key}>
            {text.fields[key]}
            <input type="datetime-local" name={key} defaultValue={toIndiaInput(schedule[key])} required />
          </label>
        ))}
        <button className="button" disabled={waiting}>
          {waiting ? text.saving : text.save}
        </button>
        <output>{message}</output>
      </form>
    </section>
  );
}
