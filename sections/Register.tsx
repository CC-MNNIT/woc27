import Link from "next/link";
import { registerSection } from "@/content/registration";

export default function Register() {
  return (
    <section id="register" className="place" tabIndex={-1} aria-label={registerSection.title}>
      <div className="portal-card">
        <h2>{registerSection.title}</h2>
        <p>{registerSection.portal.intro}</p>
        <Link className="dash-google-btn" href="/dashboard">
          {registerSection.portal.button}
        </Link>
        <p className="portal-card-note">{registerSection.portal.note}</p>
      </div>
    </section>
  );
}
