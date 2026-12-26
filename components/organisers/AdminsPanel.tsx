"use client";
import { useActionState, useState, useTransition } from "react";
import { deleteAdmin, saveAdmin } from "@/app/organisers/actions";
import type { organisersPage } from "@/content/organisers";

export default function AdminsPanel({ text, admins }: { text: typeof organisersPage.admins; admins: string[] }) {
  const [added, add, adding] = useActionState(saveAdmin, "");
  const [removing, startRemoving] = useTransition();
  const [problem, setProblem] = useState("");

  return (
    <div className="organisers-mentors">
      <p>{text.intro}</p>
      {problem && <p role="alert">{problem}</p>}
      {admins.length === 0 ? (
        <p>{text.empty}</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>{text.email}</th>
              <th>{text.remove}</th>
            </tr>
          </thead>
          <tbody>
            {admins.map((email) => (
              <tr key={email}>
                <td>{email}</td>
                <td>
                  <button
                    type="button"
                    className="organisers-plain"
                    disabled={removing}
                    onClick={() =>
                      window.confirm(text.removeConfirm.replace("{email}", email)) &&
                      startRemoving(async () => setProblem(await deleteAdmin(email)))
                    }
                  >
                    {text.remove}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <form action={add} className="organisers-add-mentor">
        <label>
          {text.email}
          <input name="email" type="email" required autoComplete="off" />
        </label>
        <button className="button" disabled={adding}>
          {adding ? text.adding : text.add}
        </button>
        <output>{added}</output>
      </form>
    </div>
  );
}
