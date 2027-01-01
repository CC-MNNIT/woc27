"use client";
import { useActionState } from "react";
import { logIn } from "@/app/organisers/actions";
import type { organisersPage } from "@/content/organisers";

// The text comes in as props, so this page's words stay out of the scripts that every visitor loads.
export default function LoginForm({ text, error }: { text: typeof organisersPage.login; error?: string }) {
  const [problem, action, waiting] = useActionState(logIn, "");

  return (
    <form action={action} className="organisers-login">
      <h1>{text.title}</h1>
      {error && <p role="alert">{Object.hasOwn(text.errors, error) ? text.errors[error] : text.errors.failed}</p>}
      {/* A plain link: Google sign-in is a redirect, not a page. */}
      {/* oxlint-disable-next-line nextjs/no-html-link-for-pages */}
      <a className="button" href="/api/auth/google?next=/organisers">
        {text.google}
      </a>
      <p>{text.googleHint}</p>
      <p className="organisers-or">{text.or}</p>
      <label htmlFor="password">{text.password}</label>
      <input
        id="password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        aria-describedby="login-problem"
      />
      <p id="login-problem" role="alert">
        {problem}
      </p>
      <button className="button" disabled={waiting}>
        {waiting ? text.checking : text.submit}
      </button>
    </form>
  );
}
