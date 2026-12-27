"use client";

import { type FormEvent, useState } from "react";
import { declineInviteAction, verifyMemberAction } from "@/app/actions/dashboard";
import { dashboardPage } from "@/content/dashboard";
import { tip } from "./tip";
import type { MemberDTO, TeamDTO } from "@/db/teams";
import { asksGithub, type Errors, fill, validateMemberSelfUpdate } from "@/lib/teams/rules";

type Props = {
  team: TeamDTO;
  member: MemberDTO;
  canEdit: boolean;
  onUpdated: (team: TeamDTO, notice: string) => void;
};

export default function InviteCard({ team, member, canEdit, onUpdated }: Props) {
  const text = dashboardPage.invites;
  const fields = dashboardPage.create.fields;
  const eventName = dashboardPage.eventNames[team.event];
  const leader = team.members.find((m) => m.collegeEmail === team.leaderEmail) ?? team.members[0];

  const [personalEmail, setPersonalEmail] = useState(member.personalEmail);
  const [phone, setPhone] = useState(member.phone);
  const [codeforces, setCodeforces] = useState(member.codeforces ?? "");
  const [github, setGithub] = useState(member.github ?? "");
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState<"verify" | "decline" | null>(null);

  async function handleVerify(e: FormEvent) {
    e.preventDefault();
    const payload = { personalEmail, phone, codeforces, github };
    const checked = validateMemberSelfUpdate(payload, member.collegeEmail, team.event);
    if ("errors" in checked) {
      setErrors(checked.errors);
      return;
    }
    setBusy("verify");
    setErrors({});
    try {
      const result = await verifyMemberAction(team.teamId, payload);
      if ("errors" in result) {
        setErrors(result.errors);
      } else {
        onUpdated(result.team, dashboardPage.notices.verified);
      }
    } catch {
      setErrors({ form: dashboardPage.errors.busy });
    } finally {
      setBusy(null);
    }
  }

  async function handleDecline() {
    if (!window.confirm(fill(text.declineConfirm, { event: eventName }))) return;
    setBusy("decline");
    setErrors({});
    try {
      const result = await declineInviteAction(team.teamId);
      if ("errors" in result) {
        setErrors(result.errors);
      } else {
        onUpdated(result.team, dashboardPage.notices.declined);
      }
    } catch {
      setErrors({ form: dashboardPage.errors.busy });
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="dash-card dash-card-invite">
      <div className="dash-card-head">
        <div>
          <h3 className="dash-card-title">
            <span className="dash-team-id">{team.teamId}</span>
            {team.name}
          </h3>
          <p className="dash-field-hint">
            {eventName} · {text.leaderLabel}: {leader?.name} ({leader?.collegeEmail})
          </p>
        </div>
        <span className="dash-badge dash-badge-pending" {...tip(dashboardPage.tips.memberPending)}>
          {dashboardPage.teams.memberStatus.pending}
        </span>
      </div>

      {errors.form && (
        <div className="dash-error-banner" role="alert">
          {errors.form}
        </div>
      )}

      <form className="dash-form" onSubmit={handleVerify} noValidate>
        <div className="dash-grid-2">
          <div className="dash-field">
            <label htmlFor={`inv-personal-${team.teamId}`}>{fields.personalEmail}</label>
            <input
              id={`inv-personal-${team.teamId}`}
              type="email"
              value={personalEmail}
              onChange={(e) => setPersonalEmail(e.target.value)}
              aria-invalid={Boolean(errors.personalEmail)}
            />
            {errors.personalEmail && <span className="dash-field-error">{errors.personalEmail}</span>}
          </div>

          <div className="dash-field">
            <label htmlFor={`inv-phone-${team.teamId}`}>{fields.phone}</label>
            <input
              id={`inv-phone-${team.teamId}`}
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              aria-invalid={Boolean(errors.phone)}
            />
            {errors.phone && <span className="dash-field-error">{errors.phone}</span>}
          </div>

          {team.event === "codestart" && (
            <div className="dash-field">
              <label htmlFor={`inv-cf-${team.teamId}`}>{fields.codeforces}</label>
              <input
                id={`inv-cf-${team.teamId}`}
                type="text"
                value={codeforces}
                onChange={(e) => setCodeforces(e.target.value)}
                aria-invalid={Boolean(errors.codeforces)}
              />
              {errors.codeforces && <span className="dash-field-error">{errors.codeforces}</span>}
            </div>
          )}

          {asksGithub(team.event) && (
            <div className="dash-field">
              <label htmlFor={`inv-gh-${team.teamId}`}>{fields.github}</label>
              <input
                id={`inv-gh-${team.teamId}`}
                type="text"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                value={github}
                onChange={(e) => setGithub(e.target.value)}
                placeholder={fields.githubHint}
                aria-invalid={Boolean(errors.github)}
              />
              {errors.github && <span className="dash-field-error">{errors.github}</span>}
            </div>
          )}
        </div>

        {canEdit ? (
          <div className="dash-card-actions">
            <button type="submit" className="button" disabled={busy !== null}>
              <span {...tip(dashboardPage.tips.verify)}>{busy === "verify" ? text.verifying : text.verifyButton}</span>
            </button>
            <button
              type="button"
              className="dash-btn-plain dash-btn-danger"
              onClick={handleDecline}
              disabled={busy !== null}
            >
              <span {...tip(dashboardPage.tips.decline)}>{busy === "decline" ? text.declining : text.declineButton}</span>
            </button>
          </div>
        ) : (
          <p className="dash-field-hint">{text.closedHint}</p>
        )}
      </form>
    </div>
  );
}
