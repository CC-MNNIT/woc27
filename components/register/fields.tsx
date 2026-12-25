import type { InputHTMLAttributes } from "react";
import { registerSection } from "@/content/registration";
import { memberFields, type MemberDraft } from "@/lib/registration/draft";
import type { Errors } from "@/lib/registration/rules";

const text = registerSection.fields;

type FieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "name"> & {
  /** Its name in the rules, such as "members.1.phone". */
  field: string;
  label: string;
  hint?: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
};

/** A label, a ruled line to write on, and the error under it. */
export function Field({ field, label, hint, error, onChange, className, ...input }: FieldProps) {
  const id = `register-${field}`;
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div className={`field ${className ?? ""}`}>
      <label htmlFor={id}>{label}</label>
      {hint && (
        <span id={`${id}-hint`} className="hint">
          {hint}
        </span>
      )}
      <input
        {...input}
        id={id}
        aria-required
        aria-invalid={!!error}
        aria-describedby={describedBy}
        data-wrong={!!error || undefined}
        onChange={(event) => onChange(event.target.value)}
      />
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </div>
  );
}

export function FieldError({ id, children }: { id: string; children?: string }) {
  return children ? (
    <p id={id} className="error">
      {children}
    </p>
  ) : null;
}

const inputs = {
  name: { type: "text", autoComplete: "name", autoCapitalize: "words", className: "wide" },
  collegeEmail: { className: "wide", type: "email", autoComplete: "off", inputMode: "email", autoCapitalize: "none", spellCheck: false },
  personalEmail: { className: "wide", type: "email", autoComplete: "email", inputMode: "email", autoCapitalize: "none", spellCheck: false },
  phone: { type: "tel", autoComplete: "tel", inputMode: "tel" },
} as const;

type MemberProps = {
  index: number;
  member: MemberDraft;
  errors: Errors;
  onChange: (field: keyof MemberDraft, value: string) => void;
};

/** The five details every member gives. The browser offers to fill in only the leader's own. */
export function MemberFields({ index, member, errors, onChange }: MemberProps) {
  return (
    <div className="fields">
      {memberFields.map((field) => {
        const path = `members.${index}.${field}`;
        if (field === "year") {
          return <YearField key={field} path={path} value={member.year} error={errors[path]} onChange={(year) => onChange("year", year)} />;
        }
        const own = index === 0 ? null : { autoComplete: "off" };
        return (
          <Field
            key={field}
            field={path}
            {...text[field]}
            {...inputs[field]}
            {...own}
            value={member[field]}
            error={errors[path]}
            onChange={(value) => onChange(field, value)}
          />
        );
      })}
    </div>
  );
}

function YearField({ path, value, error, onChange }: { path: string; value: string; error?: string; onChange: (value: string) => void }) {
  const id = `register-${path}`;
  return (
    <fieldset className="field" role="radiogroup" aria-required aria-invalid={!!error} aria-describedby={error && `${id}-error`}>
      <legend>{text.year.label}</legend>
      <div className="years">
        {Object.entries(text.year.options).map(([year, label], i) => (
          <label key={year} className="choice">
            <input
              type="radio"
              name={id}
              value={year}
              checked={value === year}
              data-wrong={(!!error && i === 0) || undefined}
              onChange={() => onChange(year)}
            />
            {label}
          </label>
        ))}
      </div>
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </fieldset>
  );
}
