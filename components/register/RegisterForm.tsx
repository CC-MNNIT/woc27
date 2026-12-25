"use client";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, useTransition } from "react";
import { register } from "@/app/actions/register";
import { registerSection } from "@/data/site";
import { findEvent, pickEvent, type Draft } from "@/lib/registration/draft";
import { focusStep } from "@/lib/registration/open";
import { check, fill, readPsNumber, stepOf, stepsFor, type Errors, type Step } from "@/lib/registration/rules";
import { keepWindow, windowFor } from "@/lib/registration/windows";
import windows from "@/public/art/sunrise-windows.json";
import { clearDraft, getSaved, serverSaved, setSaved, subscribe } from "@/lib/registration/saved";
import type { ProblemTitle } from "./RegisterBook";
import { turnPage } from "./turn";
import { CheckStep, EventStep, LeaderStep, QuestionStep, stepTitle, TeamStep, type StepProps } from "./steps";

const text = registerSection;

const views = { leader: LeaderStep, event: EventStep, team: TeamStep, question: QuestionStep, check: CheckStep };

const stepErrors = (errors: Errors, step: Step) => Object.keys(errors).filter((field) => stepOf(field) === step);

export default function RegisterForm({ problems, lastDay }: { problems: ProblemTitle[]; lastDay: boolean }) {
  const { draft, step, reachedCheck } = useSyncExternalStore(subscribe, getSaved, serverSaved);
  // Errors from the rules show only after someone presses Next, and then follow every key they type.
  const [shown, setShown] = useState<string[]>([]);
  const [fromServer, setFromServer] = useState<Errors>({});
  const [sending, startSending] = useTransition();
  const [lookForError, setLookForError] = useState(0);
  const form = useRef<HTMLFormElement>(null);

  const broken = useMemo(() => {
    const result = check(draft, problems.map((problem) => problem.number));
    return "errors" in result ? result.errors : {};
  }, [draft, problems]);

  const steps = stepsFor(draft.event);
  const firstBroken = steps.find((name) => stepErrors(broken, name).length > 0);

  const errors = { ...fromServer };
  for (const field of shown) if (broken[field]) errors[field] = broken[field];
  // An event their year can't join is said at once, because they may have come here with it selected.
  if (draft.event && broken.event) errors.event = broken.event;

  useEffect(() => {
    if (lookForError) form.current?.querySelector<HTMLElement>("[data-wrong]")?.focus();
  }, [lookForError]);

  /** Turns a page of the book, before the form changes. */
  const turnTo = (next: Step) => next !== step && turnPage(form.current, steps.indexOf(next) > steps.indexOf(step));

  const goTo = (next: Step) => {
    turnTo(next);
    setShown([]);
    setSaved({ step: next, reachedCheck: reachedCheck || next === "check" });
    focusStep();
  };

  const change = (next: Partial<Draft>, field: string) => {
    setSaved({ draft: { ...draft, ...next } });
    setFromServer(({ [field]: _fixed, form: _form, ...rest }) => rest);
  };

  /** Errors belong to a position in the team, so they can't stay when positions move. */
  const forgetErrors = () => {
    setShown([]);
    setFromServer({});
  };

  const next = () => {
    const wrong = [...stepErrors(broken, step), ...stepErrors(fromServer, step)];
    if (wrong.length) {
      setShown(wrong);
      setLookForError((count) => count + 1);
    } else if (reachedCheck) goTo(firstBroken ?? "check");
    else goTo(steps[steps.indexOf(step) + 1]);
  };

  const submit = () => {
    if (sending) return;
    if (firstBroken) return goTo(firstBroken);
    setFromServer({});
    startSending(async () => {
      const result = await register(draft).catch(() => ({ errors: { form: text.errors.offline } as Errors }));
      if ("receipt" in result) {
        keepWindow(windowFor(result.receipt, windows));
        clearDraft(result.receipt); // shows the team ID
        return;
      }
      setFromServer(result.errors);
      const wrong = steps.find((name) => stepErrors(result.errors, name).length > 0) ?? "check";
      if (wrong === "check") return;
      turnTo(wrong);
      setSaved({ step: wrong });
      setLookForError((count) => count + 1);
    });
  };

  const props: StepProps = {
    draft,
    errors,
    problems,
    goTo,
    setField: (field, value) => change({ [field]: value }, field),
    setMember: (index, field, value) =>
      change({ members: draft.members.map((member, i) => (i === index ? { ...member, [field]: value } : member)) }, `members.${index}.${field}`),
    setMembers: (members) => {
      setSaved({ draft: { ...draft, members } });
      forgetErrors();
    },
    setEvent: (event) => {
      setSaved({ draft: pickEvent(draft, event) });
      forgetErrors();
    },
  };

  const View = views[step];
  const position = steps.indexOf(step);
  const checking = step === "check";

  return (
    <div className="book">
      <div className="page page-index" data-started={position > 0 || undefined}>
        <h2>{text.title}</h2>
        <p>{lastDay ? text.closesToday : text.closes}</p>
        <nav aria-label={text.stepsLabel}>
          <ol>
            {steps.map((name, i) => {
              // A step can be opened once everything before it is right.
              const open = !firstBroken || i <= steps.indexOf(firstBroken);
              const written = summary(name, draft, broken);
              return (
                <li key={name} aria-current={name === step ? "step" : undefined}>
                  {open && name !== step && (i < position || reachedCheck) ? (
                    <button type="button" className="text-button" onClick={() => goTo(name)}>
                      {stepTitle(name, draft.event)}
                    </button>
                  ) : (
                    <span>{stepTitle(name, draft.event)}</span>
                  )}
                  {written && <span className="written">{written}</span>}
                </li>
              );
            })}
          </ol>
        </nav>
      </div>

      <form
        ref={form}
        className="page"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          if (checking) submit();
          else next();
        }}
      >
        <h3 id="register-step" tabIndex={-1}>
          <span className="progress">{fill(text.progress, { step: position + 1, total: steps.length })}</span>{" "}
          {stepTitle(step, draft.event)}
        </h3>
        <View {...props} />
        {/* Always on the page, so that screen readers notice when text appears in it. */}
        <div role="alert">{checking && errors.form && <p className="error">{errors.form}</p>}</div>
        <p className="book-actions">
          {/* aria-disabled, not disabled: the button keeps the focus while the team is being saved. */}
          <button type="submit" className="button" aria-disabled={sending}>
            {checking ? (sending ? text.buttons.submitting : text.buttons.submit) : reachedCheck ? text.buttons.toCheck : text.buttons.next}
          </button>
          {position > 0 && !sending && (
            <button type="button" className="text-button" onClick={() => goTo(steps[position - 1])}>
              {text.buttons.back}
            </button>
          )}
        </p>
      </form>
      {/* Swings open as the visitor scrolls to the book. */}
      <div className="book-cover" aria-hidden="true" />
    </div>
  );
}

/** What the left page shows as already written for a step. */
function summary(step: Step, draft: Draft, broken: Errors) {
  if (stepErrors(broken, step).length) return "";
  if (step === "leader") return draft.members[0].name.trim();
  if (step === "event") return findEvent(draft.event)?.name;
  if (step === "team") return draft.name.trim();
  if (step === "question" && draft.event === "codestart") return draft.members.map((member) => member.codeforces.trim()).join(", ");
  const ps = readPsNumber(draft.psNumber);
  return step === "question" && ps !== null ? fill(text.question.psShort, { number: String(ps).padStart(2, "0") }) : "";
}
