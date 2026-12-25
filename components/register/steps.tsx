import Link from "next/link";
import type { ProblemTitle } from "./RegisterBook";
import { events } from "@/content/events";
import { registerSection } from "@/content/registration";
import type { EventId } from "@/content/types";
import { emptyMember, findEvent, type Draft, type MemberDraft } from "@/lib/registration/draft";
import { fill, readPhone, readPsNumber, type Errors, type Step } from "@/lib/registration/rules";
import { Field, FieldError, MemberFields } from "./fields";

const text = registerSection;

export type StepProps = {
  draft: Draft;
  errors: Errors;
  problems: ProblemTitle[];
  setMember: (index: number, field: keyof MemberDraft, value: string) => void;
  setMembers: (members: MemberDraft[]) => void;
  setField: (field: "name" | "psNumber", value: string) => void;
  setEvent: (event: EventId) => void;
  goTo: (step: Step) => void;
};

export const stepTitle = (step: Step, event: Draft["event"]) =>
  step === "question" ? text.steps.question[event === "codestart" || event === "turing" ? event : "none"] : text.steps[step];

export function LeaderStep({ draft, errors, setMember }: StepProps) {
  const event = findEvent(draft.event);
  return (
    <>
      <p>
        {event && `${fill(text.event.chosen, { event: event.name })} `}
        {text.leader.intro}
      </p>
      <MemberFields index={0} member={draft.members[0]} errors={errors} onChange={(field, value) => setMember(0, field, value)} />
    </>
  );
}

export function EventStep({ draft, errors, setEvent }: StepProps) {
  const year = Number(draft.members[0].year);
  const open = (event: (typeof events)[number]) => event.years.some((allowed) => allowed === year);
  const first = events.find(open);
  return (
    <fieldset role="radiogroup" aria-required aria-invalid={!!errors.event} aria-describedby={errors.event && "register-event-error"}>
      <legend>{text.event.legend}</legend>
      <FieldError id="register-event-error">{errors.event}</FieldError>
      {events.map((event) => (
        <label key={event.id} className="choice event-choice">
          <input
            type="radio"
            name="register-event"
            value={event.id}
            disabled={!open(event)}
            checked={draft.event === event.id && open(event)}
            data-wrong={(!!errors.event && event === first) || undefined}
            onChange={() => setEvent(event.id)}
          />
          <span>
            <span className="event-name">{event.name}</span>
            {open(event)
              ? fill(text.event.members, { who: event.who, size: event.size })
              : fill(text.errors.yearNotAllowed, { event: event.name, who: event.who })}
          </span>
        </label>
      ))}
    </fieldset>
  );
}

export function TeamStep({ draft, errors, setField, setMember, setMembers }: StepProps) {
  const event = findEvent(draft.event);
  if (!event) return null;
  const { members } = draft;

  const add = () => {
    setMembers([...members, emptyMember()]);
    focusField(`members.${members.length}.name`);
  };
  const remove = (index: number) => {
    setMembers(members.filter((_, i) => i !== index));
    document.getElementById("register-add")?.focus();
  };

  return (
    <>
      <p>{fill(text.team.intro, { event: event.name, size: event.size })}</p>
      <div className="fields">
        <Field
          field="name"
          className="wide"
          label={text.fields.teamName.label}
          autoComplete="off"
          value={draft.name}
          error={errors.name}
          onChange={(value) => setField("name", value)}
        />
      </div>
      {members.slice(1).map((member, i) => (
        // Members have no name of their own until typed, and every value is kept in the draft, so the position is enough.
        <fieldset key={i} className="teammate">
          <legend>{fill(text.team.teammate, { number: i + 1 })}</legend>
          {members.length > event.team.min && (
            <button type="button" className="text-button" aria-label={fill(text.team.removeLabel, { number: i + 1 })} onClick={() => remove(i + 1)}>
              {text.team.remove}
            </button>
          )}
          <MemberFields index={i + 1} member={member} errors={errors} onChange={(field, value) => setMember(i + 1, field, value)} />
        </fieldset>
      ))}
      {errors.members && (
        <p className="error" role="alert" tabIndex={-1} data-wrong>
          {errors.members}
        </p>
      )}
      {/* Stays in place when the team is full, so the focus is not lost. */}
      <button
        type="button"
        id="register-add"
        className="text-button"
        aria-disabled={members.length >= event.team.max}
        onClick={() => members.length < event.team.max && add()}
      >
        {text.team.add}
      </button>
    </>
  );
}

const focusField = (field: string) => requestAnimationFrame(() => document.getElementById(`register-${field}`)?.focus());

export function QuestionStep({ draft, errors, problems, setField, setMember }: StepProps) {
  if (draft.event === "turing") {
    const problem = problems.find(({ number }) => number === readPsNumber(draft.psNumber));
    return (
      <>
        <p>{text.question.turing}</p>
        <p>
          <Link href={text.question.readPs.href}>{text.question.readPs.label}</Link>
        </p>
        <Field
          field="psNumber"
          className="ps-field"
          {...text.fields.psNumber}
          inputMode="numeric"
          autoComplete="off"
          value={draft.psNumber}
          error={errors.psNumber}
          onChange={(value) => setField("psNumber", value)}
        />
        <p className="ps-title" aria-live="polite">
          {problem && psTitle(problem)}
        </p>
      </>
    );
  }
  return (
    <>
      <p>{text.question.codestart}</p>
      {draft.members.map((member, i) => (
        <Field
          key={i}
          field={`members.${i}.codeforces`}
          label={fill(text.fields.codeforces.label, { name: member.name.trim() })}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          value={member.codeforces}
          error={errors[`members.${i}.codeforces`]}
          onChange={(value) => setMember(i, "codeforces", value)}
        />
      ))}
    </>
  );
}

const psTitle = ({ number, title }: ProblemTitle) =>
  fill(text.question.psFound, { number: String(number).padStart(2, "0"), title });

export function CheckStep({ draft, problems, goTo }: StepProps) {
  const event = findEvent(draft.event);
  const problem = problems.find(({ number }) => number === readPsNumber(draft.psNumber));
  const [leader, ...teammates] = draft.members;
  return (
    <>
      <p>{text.check.intro}</p>
      <Part title={text.steps.leader} onEdit={() => goTo("leader")}>
        <MemberDetails member={leader} />
      </Part>
      <Part title={text.steps.event} onEdit={() => goTo("event")}>
        <p>{event?.name}</p>
      </Part>
      <Part title={text.steps.team} onEdit={() => goTo("team")}>
        <p>
          {text.fields.teamName.label}: <strong>{draft.name.trim()}</strong>
        </p>
        {teammates.map((member, i) => (
          <MemberDetails key={i} member={member} />
        ))}
      </Part>
      {draft.event === "turing" && (
        <Part title={text.steps.question.turing} onEdit={() => goTo("question")}>
          <p>{problem && psTitle(problem)}</p>
        </Part>
      )}
      {draft.event === "codestart" && (
        <Part title={text.steps.question.codestart} onEdit={() => goTo("question")}>
          <dl className="facts">
            {draft.members.map((member, i) => [
              <dt key={`${i} name`}>{member.name.trim()}</dt>,
              <dd key={`${i} handle`}>{member.codeforces.trim()}</dd>,
            ])}
          </dl>
        </Part>
      )}
      <p className="privacy">{text.check.privacy}</p>
    </>
  );
}

function Part({ title, onEdit, children }: { title: string; onEdit: () => void; children: React.ReactNode }) {
  return (
    <section className="part">
      <h4>{title}</h4>
      <button type="button" className="text-button" aria-label={`${text.edit}: ${title}`} onClick={onEdit}>
        {text.edit}
      </button>
      <div className="part-body">{children}</div>
    </section>
  );
}

/** What will be stored, so a phone number shows the way we read it. */
function MemberDetails({ member }: { member: MemberDraft }) {
  const year = text.fields.year.options[member.year as "1" | "2"];
  return (
    <p className="member">
      <span>
        <strong>{member.name.trim()}</strong>, {year}
        <br />
        {readPhone(member.phone)}
      </span>
      <span>
        {member.collegeEmail.trim().toLowerCase()}
        <br />
        {member.personalEmail.trim().toLowerCase()}
      </span>
    </p>
  );
}
