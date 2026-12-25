import Link from "next/link";
import { castle } from "@/data/site";

export default function Castle() {
  return (
    <section className="place grid min-h-svh content-center justify-items-start gap-4">
      <h1>
        {castle.title} {castle.edition}
      </h1>
      <p className="story">{castle.tagline}</p>
      <p>
        {castle.dates}
        <br />
        {castle.place}
      </p>
      <Link className="button" href={castle.register.href}>
        {castle.register.label}
      </Link>
    </section>
  );
}
