import Link from "next/link";
import { dashboardPage } from "@/content/dashboard";
import { tip } from "./tip";

type Props = {
  configured: boolean;
  errorCode?: string;
};

export default function LoginCard({ configured, errorCode }: Props) {
  const text = dashboardPage.login;
  const errorMessage = errorCode
    ? Object.hasOwn(text.errors, errorCode)
      ? text.errors[errorCode]
      : text.errors.unknown
    : null;

  return (
    <div className="dash-login">
      <p className="dash-eyebrow">{dashboardPage.eyebrow}</p>
      <h1>{text.heading}</h1>
      <p>{text.intro}</p>

      {errorMessage && (
        <div className="dash-error-banner" role="alert">
          {errorMessage}
        </div>
      )}

      <div className="dash-login-rules">
        <h2>{text.eligibilityTitle}</h2>
        <ul>
          {text.eligibilityRules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </div>

      {configured ? (
        // Plain link: starts an OAuth redirect to Google, not a client-side page navigation.
        // oxlint-disable-next-line nextjs/no-html-link-for-pages
        <a className="dash-google-btn" href="/api/auth/google">
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="currentColor"
              d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z"
            />
          </svg>
          <span {...tip(dashboardPage.tips.login)}>{text.button}</span>
        </a>
      ) : (
        <output className="dash-error-banner">
          {text.notConfigured}
        </output>
      )}

      <p className="dash-login-back">
        <Link href="/">{text.backHome}</Link>
      </p>
    </div>
  );
}
