"use client";
import { useActionState } from "react";
import { logIn } from "@/app/organisers/actions";
import type { organisersPage } from "@/content/organisers";

// The text comes in as props, so this page's words stay out of the scripts that every visitor loads.
export default function LoginForm({ text }: { text: typeof organisersPage.login }) {
  const [problem, action, waiting] = useActionState(logIn, "");

  return (
    <form action={action} className="organisers-login">
      <h1>{text.title}</h1>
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
