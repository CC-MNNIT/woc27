"use client";
import { useActionState, useState, useTransition } from "react";
import { dealMentors, deleteMentor, saveMentor } from "@/app/organisers/actions";
import type { organisersPage } from "@/content/organisers";
import type { ListedMentor } from "@/db/queries/mentors";
import type { ListedTeam } from "@/db/queries/organisers";

type Props = {
  text: typeof organisersPage;
  mentors: ListedMentor[];
  teams: ListedTeam[];
  stackNames: Record<string, string>;
  eventNames: Record<string, string>; // the events mentors can choose
};

export default function MentorsPanel({ text, mentors, teams, stackNames, eventNames }: Props) {
  const words = text.mentors;
  const [added, add, adding] = useActionState(saveMentor, "");
  const [dealt, deal, dealing] = useActionState(dealMentors, "");
  const [removing, startRemoving] = useTransition();
  const [problem, setProblem] = useState("");
  const load = (id: string) => teams.filter((t) => t.mentorId === id).length;

  return (
    <div className="organisers-mentors">
      <p>{words.intro}</p>

      <form action={deal} className="organisers-deal">
        <button className="button" disabled={dealing || mentors.length === 0}>
          {dealing ? words.dealing : words.deal}
        </button>
        <p>{words.dealHint}</p>
        <output>{dealt}</output>
      </form>

      {problem && <p role="alert">{problem}</p>}
      {mentors.length === 0 ? (
        <p>{words.empty}</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>{words.name}</th>
              <th>{words.phone}</th>
              <th>{words.events}</th>
              <th>{words.stacks}</th>
              <th>{words.teams}</th>
              <th>{words.remove}</th>
            </tr>
          </thead>
          <tbody>
            {mentors.map((m) => (
              <tr key={m.id}>
                <td>{m.name}</td>
                <td>
                  <a href={`https://wa.me/91${m.phone}`} target="_blank" rel="noopener noreferrer">
                    {m.phone}
                  </a>
                </td>
                <td>{m.events.map((e) => eventNames[e] ?? e).join(", ")}</td>
                <td>{m.stacks.map((s) => stackNames[s] ?? s).join(", ")}</td>
                <td>{load(m.id)}</td>
                <td>
                  <button
                    type="button"
                    className="organisers-plain"
                    disabled={removing}
                    onClick={() =>
                      window.confirm(words.removeConfirm.replace("{name}", m.name)) &&
                      startRemoving(async () => setProblem(await deleteMentor(m.id)))
                    }
                  >
                    {words.remove}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <form action={add} className="organisers-add-mentor">
        <label>
          {words.name}
          <input name="name" required maxLength={80} autoComplete="off" />
        </label>
        <label>
          {words.phone}
          <input name="phone" required inputMode="tel" autoComplete="off" />
        </label>
        <fieldset>
          <legend>{words.events}</legend>
          {Object.entries(eventNames).map(([id, name]) => (
            <label key={id}>
              <input type="checkbox" name="events" value={id} defaultChecked /> {name}
            </label>
          ))}
        </fieldset>
        <fieldset>
          <legend>{words.stacks}</legend>
          {Object.entries(stackNames).map(([id, name]) => (
            <label key={id}>
              <input type="checkbox" name="stacks" value={id} /> {name}
            </label>
          ))}
        </fieldset>
        <button className="button" disabled={adding}>
          {adding ? words.adding : words.add}
        </button>
        <output>{added}</output>
      </form>
    </div>
  );
}
