import { registerSection } from "@/data/site";

export default function Register() {
  return (
    <section id="register" className="place">
      <div className="parchment grid gap-4">
        <h2>{registerSection.title}</h2>
        <p>
          {registerSection.notOpen}
          <br />
          {registerSection.closes}
        </p>
      </div>
    </section>
  );
}
