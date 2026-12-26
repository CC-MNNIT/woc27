"use client";

import { type FormEvent, useState } from "react";
import { submitAbstractAction, submitFinalAction } from "@/app/actions/dashboard";
import { dashboardPage } from "@/content/dashboard";
import { tip } from "./tip";
import type { EventId } from "@/content/types";
import type { TeamDTO } from "@/db/teams";
import type { Phase } from "@/lib/registration/dates";
import { formatIndiaDateTime } from "@/lib/teams/dates";
import { type Errors, fill, validateAbstract, validateFinal } from "@/lib/teams/rules";

type Kind = "abstract" | "final";

const FIELDS = { abstract: ["driveUrl"], final: ["pptUrl", "repoUrl", "liveUrl"] } as const;
const SEND = { abstract: submitAbstractAction, final: submitFinalAction };
const CHECK = {
  abstract: (values: Record<string, string>) => validateAbstract(values),
  final: (values: Record<string, string>, event: EventId) => validateFinal(values, event),
};

type Props = {
  kind: Kind;
  team: TeamDTO;
  isLeader: boolean;
  phase: Phase;
  opens: number;
  closes: number;
  onSaved: (team: TeamDTO) => void;
};

/** The abstract (one Drive link) or the final submission (PPT link, optional deployed link), sent by the team leader. */
export default function SubmissionForm({ kind, team, isLeader, phase, opens, closes, onSaved }: Props) {
  const text = dashboardPage[kind];
  const labels: Record<string, { label: string; placeholder: string; hint: string }> = { ...text.fields };
  if (kind === "final") {
    const { repoLabel, repoHint } = dashboardPage.final;
    labels.repoUrl = { ...labels.repoUrl, label: repoLabel[team.event] ?? "", hint: repoHint[team.event] ?? "" };
  }
  const saved = team[kind] as Record<string, string> | undefined;
  const fields = FIELDS[kind];
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(fields.map((key) => [key, saved?.[key] ?? ""])),
  );
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const checked = CHECK[kind](values, team.event);
    if ("errors" in checked) {
      setErrors(checked.errors);
      return;
    }
    setBusy(true);
    setErrors({});
    try {
      const result = await SEND[kind](team.teamId, values);
      if ("errors" in result) setErrors(result.errors);
      else onSaved(result.team);
    } catch {
      setErrors({ form: dashboardPage.errors.busy });
    } finally {
      setBusy(false);
    }
  }

  const hint = (line: string) => <p className="dash-field-hint">{line}</p>;
  const confirmed = team.status === "confirmed";

  return (
    <div className="dash-abstract-box">
      <h3 {...tip(dashboardPage.tips[kind])}>{text.heading}</h3>

      {saved && (
        <div className="dash-abstract-saved">
          {hint(fill(text.submittedAt, { date: formatIndiaDateTime(Date.parse(saved.updatedAt)) }))}
          {fields.map(
            (key) =>
              saved[key] && (
                <p key={key}>
                  <strong>{labels[key].label}:</strong>{" "}
                  <a href={saved[key]} target="_blank" rel="noopener noreferrer">
                    {saved[key]}
                  </a>
                </p>
              ),
          )}
        </div>
      )}

      {phase === "before" && hint(fill(text.notOpen, { date: formatIndiaDateTime(opens) }))}
      {phase === "closed" && hint(fill(text.closed, { date: formatIndiaDateTime(closes) }))}
      {phase === "open" && !isLeader && hint(text.leaderOnly)}
      {phase === "open" && isLeader && !confirmed && hint(text.notConfirmed)}

      {phase === "open" && isLeader && confirmed && (
        <form className="dash-form" onSubmit={handleSubmit} noValidate>
          {hint(fill(text.intro, { date: formatIndiaDateTime(closes) }))}
          {errors.form && (
            <div className="dash-error-banner" role="alert">
              {errors.form}
            </div>
          )}
          <div className={fields.length > 1 ? "dash-grid-2" : undefined}>
            {fields.map((key) => {
              const field = labels[key];
              const id = `${key}-${team.teamId}`;
              return (
                <div className="dash-field" key={key}>
                  <label htmlFor={id}>{field.label}</label>
                  <input
                    id={id}
                    type="url"
                    value={values[key]}
                    onChange={(e) => setValues((v) => ({ ...v, [key]: e.target.value }))}
                    placeholder={field.placeholder}
                    aria-invalid={Boolean(errors[key])}
                  />
                  <span className="dash-field-hint">{field.hint}</span>
                  {errors[key] && <span className="dash-field-error">{errors[key]}</span>}
                </div>
              );
            })}
          </div>
          <div className="dash-card-actions">
            <button type="submit" className="button" disabled={busy}>
              <span {...tip(dashboardPage.tips.send)}>{busy ? text.submitting : saved ? text.update : text.submit}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
