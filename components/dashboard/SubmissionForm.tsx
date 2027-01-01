"use client";

import Link from "next/link";
import { type FormEvent, useState } from "react";
import { submitAbstractAction, submitFinalAction } from "@/app/actions/dashboard";
import { dashboardPage } from "@/content/dashboard";
import { tip } from "./tip";
import type { EventId } from "@/content/types";
import type { TeamDTO } from "@/db/teams";
import type { Phase } from "@/lib/registration/dates";
import { formatIndiaDateTime } from "@/lib/teams/dates";
import { type Errors, fill, validateAbstract, validateFinal } from "@/lib/teams/rules";

export type ProblemOption = { number: number; title: string };

type Kind = "abstract" | "final";

const FIELDS = { abstract: ["driveUrl"], final: ["pptUrl", "repoUrl", "liveUrl"] } as const;
const SEND = { abstract: submitAbstractAction, final: submitFinalAction };
const CHECK = {
  abstract: (values: Record<string, string>) => validateAbstract(values),
  final: (values: Record<string, string>, event: EventId, psNumbers: number[]) => validateFinal(values, event, psNumbers),
};

type Props = {
  kind: Kind;
  team: TeamDTO;
  /** The announced problem statements. A Turing team must say which one it has solved. */
  problems: ProblemOption[];
  isLeader: boolean;
  phase: Phase;
  opens: number;
  closes: number;
  onSaved: (team: TeamDTO) => void;
};

/** The abstract (one Drive link) or the final submission (Turing's problem statement, PPT link, code link, optional deployed link), sent by the team leader. */
export default function SubmissionForm({ kind, team, problems, isLeader, phase, opens, closes, onSaved }: Props) {
  const text = dashboardPage[kind];
  const labels: Record<string, { label: string; placeholder: string; hint: string }> = { ...text.fields };
  if (kind === "final") {
    const { repoLabel, repoHint } = dashboardPage.final;
    labels.repoUrl = { ...labels.repoUrl, label: repoLabel[team.event] ?? "", hint: repoHint[team.event] ?? "" };
  }
  const saved = team[kind] as Record<string, string> | undefined;
  const fields = FIELDS[kind];
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries([...fields.map((key) => [key, saved?.[key] ?? ""]), ["psNumber", String(team.psNumber ?? "")]]),
  );
  const asksPs = kind === "final" && team.event === "turing" && problems.length > 0;
  const { ps } = dashboardPage.final;
  const psId = `psNumber-${team.teamId}`;
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const checked = CHECK[kind](values, team.event, problems.map(({ number }) => number));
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
            {asksPs && (
              <div className="dash-field">
                <label htmlFor={psId}>{ps.label}</label>
                <select
                  id={psId}
                  required
                  value={values.psNumber}
                  onChange={(e) => setValues((v) => ({ ...v, psNumber: e.target.value }))}
                  aria-invalid={Boolean(errors.psNumber)}
                >
                  <option value="">{ps.choose}</option>
                  {problems.map(({ number, title }) => (
                    <option key={number} value={number}>
                      {fill(ps.option, { number: String(number).padStart(2, "0"), title })}
                    </option>
                  ))}
                </select>
                <span className="dash-field-hint">
                  <Link href="/ps">{dashboardPage.teams.readPs}</Link>
                </span>
                {errors.psNumber && <span className="dash-field-error">{errors.psNumber}</span>}
              </div>
            )}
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
