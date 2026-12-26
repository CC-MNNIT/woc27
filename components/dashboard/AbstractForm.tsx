"use client";

import { type FormEvent, useState } from "react";
import { submitAbstractAction } from "@/app/actions/dashboard";
import { dashboardPage } from "@/content/dashboard";
import type { TeamDTO } from "@/db/teams";
import { formatIndiaDateTime } from "@/lib/teams/dates";
import { type Errors, fill, validateAbstract } from "@/lib/teams/rules";

type Props = {
  team: TeamDTO;
  isLeader: boolean;
  canSubmit: boolean;
  startTimestamp: number | null;
  onSaved: (team: TeamDTO) => void;
};

export default function AbstractForm({ team, isLeader, canSubmit, startTimestamp, onSaved }: Props) {
  const text = dashboardPage.abstract;
  const [pptUrl, setPptUrl] = useState(team.abstract?.pptUrl ?? "");
  const [liveUrl, setLiveUrl] = useState(team.abstract?.liveUrl ?? "");
  const [summary, setSummary] = useState(team.abstract?.summary ?? "");
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const payload = { pptUrl, liveUrl, summary };
    const checked = validateAbstract(payload);
    if ("errors" in checked) {
      setErrors(checked.errors);
      return;
    }

    setBusy(true);
    setErrors({});
    try {
      const result = await submitAbstractAction(team.teamId, payload);
      if ("errors" in result) {
        setErrors(result.errors);
      } else {
        onSaved(result.team);
      }
    } catch {
      setErrors({ form: dashboardPage.errors.busy });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="dash-abstract-box">
      <h3>{text.heading}</h3>

      {team.abstract && (
        <div className="dash-abstract-saved">
          <p className="dash-field-hint">
            {fill(text.submittedAt, { date: formatIndiaDateTime(Date.parse(team.abstract.updatedAt)) })}
          </p>
          <p>
            <strong>{text.pptLabel}:</strong>{" "}
            <a href={team.abstract.pptUrl} target="_blank" rel="noopener noreferrer">
              {team.abstract.pptUrl}
            </a>
          </p>
          {team.abstract.liveUrl && (
            <p>
              <strong>{text.liveLabel}:</strong>{" "}
              <a href={team.abstract.liveUrl} target="_blank" rel="noopener noreferrer">
                {team.abstract.liveUrl}
              </a>
            </p>
          )}
          {team.abstract.summary && <p>{team.abstract.summary}</p>}
        </div>
      )}

      {!isLeader && <p className="dash-field-hint" style={{ marginTop: "0.5rem" }}>{text.leaderOnly}</p>}

      {isLeader && team.status !== "confirmed" && (
        <p className="dash-field-hint" style={{ marginTop: "0.5rem" }}>{text.notConfirmed}</p>
      )}

      {isLeader && team.status === "confirmed" && !canSubmit && (
        <p className="dash-field-hint" style={{ marginTop: "0.5rem" }}>
          {startTimestamp !== null
            ? fill(text.notOpen, { date: formatIndiaDateTime(startTimestamp) })
            : text.notConfigured}
        </p>
      )}

      {isLeader && team.status === "confirmed" && canSubmit && (
        <form className="dash-form" onSubmit={handleSubmit} noValidate>
          <p className="dash-field-hint">{text.intro}</p>
          {errors.form && (
            <div className="dash-error-banner" role="alert">
              {errors.form}
            </div>
          )}

          <div className="dash-grid-2">
            <div className="dash-field">
              <label htmlFor={`ppt-${team.teamId}`}>{text.pptLabel}</label>
              <input
                id={`ppt-${team.teamId}`}
                type="url"
                value={pptUrl}
                onChange={(e) => setPptUrl(e.target.value)}
                placeholder="https://docs.google.com/presentation/..."
                aria-invalid={Boolean(errors.pptUrl)}
              />
              <span className="dash-field-hint">{text.pptHint}</span>
              {errors.pptUrl && <span className="dash-field-error">{errors.pptUrl}</span>}
            </div>

            <div className="dash-field">
              <label htmlFor={`live-${team.teamId}`}>{text.liveLabel}</label>
              <input
                id={`live-${team.teamId}`}
                type="url"
                value={liveUrl}
                onChange={(e) => setLiveUrl(e.target.value)}
                placeholder="https://your-project.example.com"
                aria-invalid={Boolean(errors.liveUrl)}
              />
              <span className="dash-field-hint">{text.liveHint}</span>
              {errors.liveUrl && <span className="dash-field-error">{errors.liveUrl}</span>}
            </div>
          </div>

          <div className="dash-field">
            <label htmlFor={`summary-${team.teamId}`}>{text.summaryLabel}</label>
            <textarea
              id={`summary-${team.teamId}`}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              maxLength={1000}
              aria-invalid={Boolean(errors.summary)}
            />
            <span className="dash-field-hint">{text.summaryHint}</span>
            {errors.summary && <span className="dash-field-error">{errors.summary}</span>}
          </div>

          <div className="dash-card-actions">
            <button type="submit" className="button" disabled={busy}>
              {busy ? text.submitting : team.abstract ? text.update : text.submit}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
