import Logo from "@/components/Logo";
import Icon from "@/components/Icon";
import { hero } from "@/data/site";

export default function Hero() {
  return (
    <section className="hero" id="home">
      <div className="hero-grain" />
      <div className="hero-orbit orbit-one" />
      <div className="hero-orbit orbit-two" />
      <div className="hero-stars" aria-hidden="true">
        {Array.from({ length: 34 }, (_, i) => (
          <i
            key={i}
            style={{
              left: `${(i * 37 + 7) % 100}%`,
              top: `${(i * 61 + 11) % 100}%`,
              opacity: 0.25 + (i % 4) * 0.12,
              animationDuration: `${2 + (i % 5) * 0.6}s`,
            }}
          />
        ))}
      </div>
      <Logo width={190} className="hero-logo relative z-10" priority />
      <div className="hero-copy">
        <p className="hero-kicker">
          <Icon name="star" size={11} /> {hero.kicker}{" "}
          <Icon name="star" size={11} />
        </p>
        <p className="hero-edition">
          {hero.edition} <span>·</span> {hero.year}
        </p>
        <h1>
          {hero.titleTop}
          <br />
          <em>{hero.titleBottom}</em>
        </h1>
        <div className="hero-rule">
          <span />
          <b>{hero.version}</b>
          <span />
        </div>
        <p className="hero-tagline">
          {hero.taglineLine1}
          <br />
          <strong>{hero.taglineStrong}</strong>
        </p>
        <div className="hero-actions">
          <a className="button button-gold" href={hero.primaryCta.href}>
            {hero.primaryCta.label} <Icon name="arrowUp" size={15} />
          </a>
          <a className="text-link" href={hero.secondaryCta.href}>
            {hero.secondaryCta.label} <Icon name="arrowDown" size={15} />
          </a>
        </div>
      </div>
      <div className="hero-bottom">
        <span>{hero.bottomNote}</span>
        <a className="coords" href={hero.coordinates.href} target="_blank" rel="noreferrer">{hero.coordinates.label}</a>
      </div>
      <div className="hero-side-note">
        {hero.sideNotePlace} <i /> {hero.sideNoteCountry}
      </div>
    </section>
  );
}
