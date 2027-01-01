"use client";

import Link from "next/link";
import { type FormEvent, useState } from "react";
import { createTeamAction, updateTeamAction } from "@/app/actions/dashboard";
import { dashboardPage } from "@/content/dashboard";
import { tip } from "./tip";
import { events } from "@/content/events";
import type { EventId } from "@/content/types";
import type { TeamDTO } from "@/db/teams";
import { parseCollegeEmail } from "@/lib/auth/email";
import { readPsNumber } from "@/lib/registration/rules";
import { asksGithub, barredBy, type Errors, fill, STACK_TAGS, type StackTag, validateTeamInput } from "@/lib/teams/rules";

export type ProblemOption = { number: number; title: string };

type MemberState = {
  name: string;
  collegeEmail: string;
  personalEmail: string;
  phone: string;
  codeforces: string;
  github: string;
};

type Props = {
  mode: "create" | "edit";
  user: { name: string; email: string; year: 1 | 2 };
  problems: ProblemOption[];
  /** Instead of the PS number, while there are no problems yet */
  psSoon: string;
  joinedEvents: EventId[];
  initialTeam?: TeamDTO;
  devBypass?: boolean;
  onSaved: (team: TeamDTO) => void;
  onCancel?: () => void;
};

const emptyMember = (): MemberState => ({
  name: "",
  collegeEmail: "",
  personalEmail: "",
  phone: "",
  codeforces: "",
  github: "",
});

export default function TeamForm({
  mode,
  user,
  problems,
  psSoon,
  joinedEvents,
  initialTeam,
  devBypass = false,
  onSaved,
  onCancel,
}: Props) {
  const text = dashboardPage.create;
  const isEdit = mode === "edit" && Boolean(initialTeam);

  const firstEligible =
    events.find((event) => !barredBy(event, user) && !joinedEvents.includes(event.id))?.id ?? "";

  const [eventId, setEventId] = useState<EventId | "">(initialTeam?.event ?? firstEligible);
  const [name, setName] = useState(initialTeam?.name ?? "");
  const [psNumber, setPsNumber] = useState(initialTeam?.psNumber != null ? String(initialTeam.psNumber) : "");
  const [stackTags, setStackTags] = useState<StackTag[]>(initialTeam?.stack?.tags ?? []);
  const [stackTools, setStackTools] = useState(initialTeam?.stack?.tools ?? "");
  const [members, setMembers] = useState<MemberState[]>(() => {
    if (initialTeam) {
      return initialTeam.members.map((m) => ({
        name: m.name,
        collegeEmail: m.collegeEmail,
        personalEmail: m.personalEmail,
        phone: m.phone,
        codeforces: m.codeforces ?? "",
        github: m.github ?? "",
      }));
    }
    const min = events.find((e) => e.id === firstEligible)?.team.min ?? 1;
    const list: MemberState[] = [{ ...emptyMember(), name: user.name, collegeEmail: user.email }];
    while (list.length < min) list.push(emptyMember());
    return list;
  });
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);

  const activeEvent = events.find((e) => e.id === eventId);
  const psNumbers = problems.map((p) => p.number);
  const matchedProblem = (() => {
    const num = readPsNumber(psNumber);
    return num === null ? null : (problems.find((p) => p.number === num) ?? null);
  })();

  function chooseEvent(next: EventId) {
    setEventId(next);
    setErrors({});
    const target = events.find((e) => e.id === next);
    if (!target) return;
    setMembers((prev) => {
      const kept = prev.filter((m, i) => i === 0 || m.name || m.collegeEmail || m.personalEmail || m.phone);
      while (kept.length < target.team.min) kept.push(emptyMember());
      return kept.slice(0, target.team.max);
    });
  }

  function updateMember(index: number, field: keyof MemberState, value: string) {
    setMembers((prev) => prev.map((m, i) => (i === index ? { ...m, [field]: value } : m)));
  }

  function addMember() {
    if (!activeEvent || members.length >= activeEvent.team.max) return;
    setMembers((prev) => [...prev, emptyMember()]);
  }

  function removeMember(index: number) {
    if (index === 0 || !activeEvent || members.length <= activeEvent.team.min) return;
    setMembers((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const payload = { event: eventId, name, psNumber, stack: { tags: stackTags, tools: stackTools }, members };
    const checked = validateTeamInput(payload, user, psNumbers, { devBypass });
    if ("errors" in checked) {
      setErrors(checked.errors);
      return;
    }

    setBusy(true);
    setErrors({});
    try {
      const result = isEdit
        ? await updateTeamAction(initialTeam!.teamId, payload)
        : await createTeamAction(payload);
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
    <form className="dash-form" onSubmit={handleSubmit} noValidate>
      {errors.form && (
        <div className="dash-error-banner" role="alert">
          {errors.form}
        </div>
      )}
      {/* The event can't be changed any more, so there is no field to show its error at. */}
      {isEdit && errors.event && (
        <div className="dash-error-banner" role="alert">
          {errors.event}
        </div>
      )}

      {!isEdit && (
        <fieldset>
          <legend style={{ fontWeight: 700, marginBottom: "0.5rem" }}>{text.eventLabel}</legend>
          <div className="dash-event-grid">
            {events.map((event) => {
              const barred = barredBy(event, user);
              const joined = joinedEvents.includes(event.id);
              const disabled = Boolean(barred) || joined;
              const selected = eventId === event.id;
              return (
                <label
                  key={event.id}
                  className="dash-event-option"
                  data-selected={selected ? "true" : undefined}
                  data-disabled={disabled ? "true" : undefined}
                >
                  <span>
                    <input
                      type="radio"
                      name="event"
                      value={event.id}
                      checked={selected}
                      disabled={disabled}
                      onChange={() => chooseEvent(event.id)}
                    />
                    <strong>{event.name}</strong>
                  </span>
                  <span className="dash-field-hint">
                    {fill(text.eventMeta, { who: event.who, size: event.size })}
                  </span>
                  {joined && <span className="dash-field-hint">{text.eventJoined}</span>}
                  {barred && (
                    <span className="dash-field-hint">
                      {fill(text.eventIneligible, { who: event.who, account: barred })}
                    </span>
                  )}
                </label>
              );
            })}
          </div>
          {errors.event && <p className="dash-field-error">{errors.event}</p>}
        </fieldset>
      )}

      <div className="dash-grid-2">
        <div className="dash-field">
          <label htmlFor={`${mode}-team-name`}>{text.teamName}</label>
          <input
            id={`${mode}-team-name`}
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={40}
            aria-invalid={Boolean(errors.name)}
          />
          <span className="dash-field-hint">{text.teamNameHint}</span>
          {errors.name && <span className="dash-field-error">{errors.name}</span>}
        </div>

        {activeEvent?.id === "devjam" && (
          <fieldset className="dash-field dash-stack" aria-describedby={`${mode}-stack-hint`}>
            <legend>{text.stack}</legend>
            <span id={`${mode}-stack-hint`} className="dash-field-hint">
              {text.stackHint}
            </span>
            <div className="dash-stack-tags">
              {STACK_TAGS.map((tag) => (
                <label key={tag} data-selected={stackTags.includes(tag)}>
                  <input
                    type="checkbox"
                    checked={stackTags.includes(tag)}
                    onChange={(e) =>
                      setStackTags((now) => (e.target.checked ? [...now, tag] : now.filter((t) => t !== tag)))
                    }
                  />
                  {dashboardPage.stackTags[tag]}
                </label>
              ))}
            </div>
            {errors.stack && <span className="dash-field-error">{errors.stack}</span>}
            <label htmlFor={`${mode}-stack-tools`}>{text.stackTools}</label>
            <input
              id={`${mode}-stack-tools`}
              type="text"
              value={stackTools}
              onChange={(e) => setStackTools(e.target.value)}
              maxLength={120}
              placeholder={text.stackToolsHint}
            />
          </fieldset>
        )}

        {activeEvent?.id === "turing" && problems.length === 0 && <p className="dash-field-hint">{psSoon}</p>}
        {activeEvent?.id === "turing" && problems.length > 0 && (
          <div className="dash-field">
            <label htmlFor={`${mode}-ps-number`}>{text.psNumber}</label>
            <input
              id={`${mode}-ps-number`}
              type="text"
              inputMode="numeric"
              value={psNumber}
              onChange={(e) => setPsNumber(e.target.value)}
              aria-invalid={Boolean(errors.psNumber)}
            />
            <span className="dash-field-hint">
              {matchedProblem
                ? fill(text.psFound, {
                    number: String(matchedProblem.number).padStart(2, "0"),
                    title: matchedProblem.title,
                  })
                : text.psNumberHint}{" "}
              <Link href="/ps">{dashboardPage.teams.readPs}</Link>
            </span>
            {errors.psNumber && <span className="dash-field-error">{errors.psNumber}</span>}
          </div>
        )}
      </div>

      <div>
        <h3 style={{ fontSize: "1.45rem", marginBottom: "0.65rem" }}>{text.membersHeading}</h3>
        {errors.members && <p className="dash-field-error" style={{ marginBottom: "0.65rem" }}>{errors.members}</p>}

        <div className="dash-cards">
          {members.map((member, i) => {
            const isLeader = i === 0;
            const prefix = `members.${i}.`;
            const parsed = !isLeader && member.collegeEmail.trim() ? parseCollegeEmail(member.collegeEmail) : null;

            return (
              <div key={i} className="dash-member-fieldset">
                <div className="dash-member-legend-row">
                  <h4>{isLeader ? text.leaderNote : fill(text.teammateLabel, { number: i + 1 })}</h4>
                  {!isLeader && activeEvent && members.length > activeEvent.team.min && (
                    <button
                      type="button"
                      className="dash-btn-plain dash-btn-danger"
                      onClick={() => removeMember(i)}
                    >
                      {text.removeTeammate}
                    </button>
                  )}
                </div>

                <div className="dash-grid-2">
                  <div className="dash-field">
                    <label htmlFor={`${mode}-m-${i}-name`}>{text.fields.name}</label>
                    <input
                      id={`${mode}-m-${i}-name`}
                      type="text"
                      value={member.name}
                      onChange={(e) => updateMember(i, "name", e.target.value)}
                      maxLength={80}
                      aria-invalid={Boolean(errors[`${prefix}name`])}
                    />
                    {errors[`${prefix}name`] && <span className="dash-field-error">{errors[`${prefix}name`]}</span>}
                  </div>

                  <div className="dash-field">
                    <label htmlFor={`${mode}-m-${i}-college`}>{text.fields.collegeEmail}</label>
                    <input
                      id={`${mode}-m-${i}-college`}
                      type="email"
                      value={isLeader ? user.email : member.collegeEmail}
                      readOnly={isLeader}
                      onChange={(e) => updateMember(i, "collegeEmail", e.target.value)}
                      placeholder={text.fields.collegeEmailHint}
                      aria-invalid={Boolean(errors[`${prefix}collegeEmail`])}
                    />
                    {parsed?.ok && (
                      <span className="dash-field-hint">
                        {fill(text.derivedYear, { year: dashboardPage.header.year[parsed.value.year] })}
                      </span>
                    )}
                    {errors[`${prefix}collegeEmail`] && (
                      <span className="dash-field-error">{errors[`${prefix}collegeEmail`]}</span>
                    )}
                  </div>

                  <div className="dash-field">
                    <label htmlFor={`${mode}-m-${i}-personal`}>{text.fields.personalEmail}</label>
                    <input
                      id={`${mode}-m-${i}-personal`}
                      type="email"
                      value={member.personalEmail}
                      onChange={(e) => updateMember(i, "personalEmail", e.target.value)}
                      aria-invalid={Boolean(errors[`${prefix}personalEmail`])}
                    />
                    {errors[`${prefix}personalEmail`] && (
                      <span className="dash-field-error">{errors[`${prefix}personalEmail`]}</span>
                    )}
                  </div>

                  <div className="dash-field">
                    <label htmlFor={`${mode}-m-${i}-phone`}>{text.fields.phone}</label>
                    <input
                      id={`${mode}-m-${i}-phone`}
                      type="tel"
                      value={member.phone}
                      onChange={(e) => updateMember(i, "phone", e.target.value)}
                      placeholder={text.fields.phoneHint}
                      aria-invalid={Boolean(errors[`${prefix}phone`])}
                    />
                    {errors[`${prefix}phone`] && (
                      <span className="dash-field-error">{errors[`${prefix}phone`]}</span>
                    )}
                  </div>

                  {activeEvent?.id === "codestart" && (
                    <div className="dash-field">
                      <label htmlFor={`${mode}-m-${i}-cf`}>{text.fields.codeforces}</label>
                      <input
                        id={`${mode}-m-${i}-cf`}
                        type="text"
                        value={member.codeforces}
                        onChange={(e) => updateMember(i, "codeforces", e.target.value)}
                        aria-invalid={Boolean(errors[`${prefix}codeforces`])}
                      />
                      {errors[`${prefix}codeforces`] && (
                        <span className="dash-field-error">{errors[`${prefix}codeforces`]}</span>
                      )}
                    </div>
                  )}

                  {activeEvent && asksGithub(activeEvent.id) && (
                    <div className="dash-field">
                      <label htmlFor={`${mode}-m-${i}-gh`}>{text.fields.github}</label>
                      <input
                        id={`${mode}-m-${i}-gh`}
                        type="text"
                        autoCapitalize="none"
                        autoCorrect="off"
                        spellCheck={false}
                        value={member.github}
                        onChange={(e) => updateMember(i, "github", e.target.value)}
                        placeholder={text.fields.githubHint}
                        aria-invalid={Boolean(errors[`${prefix}github`])}
                      />
                      {errors[`${prefix}github`] && (
                        <span className="dash-field-error">{errors[`${prefix}github`]}</span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {activeEvent && members.length < activeEvent.team.max && (
          <div style={{ marginTop: "0.85rem" }}>
            <button type="button" className="dash-btn-plain" onClick={addMember}>
              <span {...tip(dashboardPage.tips.addTeammate)}>{text.addTeammate}</span>
            </button>
          </div>
        )}
      </div>

      <p className="dash-field-hint">{text.privacy}</p>

      <div className="dash-card-actions">
        <button type="submit" className="button" disabled={busy || !activeEvent}>
          {busy
            ? isEdit
              ? text.saving
              : text.creating
            : isEdit
              ? text.submitEdit
              : text.submitCreate}
        </button>
        {onCancel && (
          <button type="button" className="dash-btn-plain" onClick={onCancel} disabled={busy}>
            {dashboardPage.teams.cancelEdit}
          </button>
        )}
      </div>
    </form>
  );
}
